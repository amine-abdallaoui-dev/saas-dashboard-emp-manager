import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTasks, addTask, changeTaskStatus, removeTask } from '../redux/slices/taskSlice';
import { fetchEmployees } from '../redux/slices/employeeSlice';
import Table from '../components/Table';
import Pagination from '../components/Pagination';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Select from '../components/Select';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import useAuth from '../hooks/useAuth';
import { formatDate, getInitials } from '../utils/formatters';
import { TASK_PRIORITIES, TASK_STATUSES } from '../utils/constants';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineTrash, HiOutlineCheckCircle, HiOutlinePlay } from 'react-icons/hi';

const Tasks = () => {
  const dispatch = useDispatch();
  const { isAdminOrAbove, isManagerOrAbove, user } = useAuth();
  const { tasks, pagination, loading, error } = useSelector((state) => state.tasks);
  const { employees } = useSelector((state) => state.employees);

  const [modalOpen, setModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [form, setForm] = useState({ title: '', description: '', assignedTo: '', priority: 'medium', deadline: '' });

  useEffect(() => {
    const params = {};
    if (statusFilter) params.status = statusFilter;
    dispatch(fetchTasks(params));
    if (isManagerOrAbove) dispatch(fetchEmployees({ limit: 50 }));
  }, [dispatch, statusFilter, isManagerOrAbove]);

  const openCreateModal = () => {
    setForm({ title: '', description: '', assignedTo: '', priority: 'medium', deadline: '' });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title) {
      toast.error('Title is required');
      return;
    }
    try {
      await dispatch(addTask(form)).unwrap();
      toast.success('Task created');
      setModalOpen(false);
      dispatch(fetchTasks({}));
    } catch (err) {
      toast.error(err || 'Failed to create task');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await dispatch(changeTaskStatus({ id, data: { status } })).unwrap();
      toast.success(`Task ${status.replace('_', ' ')}`);
      dispatch(fetchTasks({}));
    } catch (err) {
      toast.error(err || 'Failed to update');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await dispatch(removeTask(id)).unwrap();
      toast.success('Task deleted');
      dispatch(fetchTasks({}));
    } catch (err) {
      toast.error(err || 'Failed to delete');
    }
  };

  const columns = [
    { key: 'title', label: 'Task', render: (row) => (
      <div>
        <p className="font-medium text-gray-900 dark:text-white">{row.title}</p>
        {row.description && <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[300px]">{row.description}</p>}
      </div>
    )},
    { key: 'assignedTo', label: 'Assigned To', render: (row) => (
      row.assignedTo ? (
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-[10px] font-medium text-indigo-700 dark:text-indigo-400">
            {getInitials(row.assignedTo?.user?.name)}
          </div>
          <span className="text-sm text-gray-700 dark:text-gray-300">{row.assignedTo?.user?.name}</span>
        </div>
      ) : <span className="text-sm text-gray-400">Unassigned</span>
    )},
    { key: 'priority', label: 'Priority', render: (row) => <Badge status={row.priority} /> },
    { key: 'deadline', label: 'Deadline', render: (row) => row.deadline ? formatDate(row.deadline) : '—' },
    { key: 'status', label: 'Status', render: (row) => (
      <div className="flex items-center gap-2">
        <Badge status={row.status} />
        <div className="flex gap-1">
          {row.status === 'pending' && (
            <button onClick={() => handleStatusChange(row._id, 'in_progress')} className="p-1 rounded text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30" title="Start">
              <HiOutlinePlay className="w-4 h-4" />
            </button>
          )}
          {row.status === 'in_progress' && (
            <button onClick={() => handleStatusChange(row._id, 'completed')} className="p-1 rounded text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30" title="Complete">
              <HiOutlineCheckCircle className="w-4 h-4" />
            </button>
          )}
          {isAdminOrAbove && (
            <button onClick={() => handleDelete(row._id)} className="p-1 rounded text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30" title="Delete">
              <HiOutlineTrash className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    )},
  ];

  if (error) return <ErrorState message={error} onRetry={() => dispatch(fetchTasks({}))} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Tasks</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Manage and track tasks</p>
        </div>
        {isManagerOrAbove && (
          <button onClick={openCreateModal} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg flex items-center gap-2">
            <HiOutlinePlus className="w-4 h-4" /> Create Task
          </button>
        )}
      </div>

      <div className="flex gap-4">
        <Select
          options={TASK_STATUSES.map(s => ({ value: s, label: s.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) }))}
          value={statusFilter}
          onChange={setStatusFilter}
          placeholder="All Statuses"
          className="w-44"
        />
      </div>

      {tasks.length === 0 && !loading ? (
        <EmptyState title="No tasks yet" description="Create a task to get started" action={isManagerOrAbove ? openCreateModal : undefined} actionText="Create Task" />
      ) : (
        <Table columns={columns} data={tasks} loading={loading} emptyMessage="No tasks found" />
      )}

      <Pagination page={pagination.page} pages={pagination.pages} onPageChange={(p) => dispatch(fetchTasks({ page: p }))} />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Task" size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Task Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} required />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Task description..."
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Priority"
              options={TASK_PRIORITIES.map(p => ({ value: p, label: p.charAt(0).toUpperCase() + p.slice(1) }))}
              value={form.priority}
              onChange={(v) => setForm({ ...form, priority: v })}
            />
            <Select
              label="Assign To"
              options={employees.filter(e => e.user?.isActive !== false).map(e => ({ value: e._id, label: e.user?.name || 'Unknown' }))}
              value={form.assignedTo}
              onChange={(v) => setForm({ ...form, assignedTo: v })}
              placeholder="Select employee"
            />
          </div>
          <Input label="Deadline" type="date" value={form.deadline} onChange={(v) => setForm({ ...form, deadline: v })} />
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg">
              Create Task
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Tasks;
