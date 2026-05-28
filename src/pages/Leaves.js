import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchLeaves, addLeave, approveLeave } from '../redux/slices/leaveSlice';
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
import { LEAVE_TYPES } from '../utils/constants';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineCheck, HiOutlineX } from 'react-icons/hi';

const Leaves = () => {
  const dispatch = useDispatch();
  const { isAdminOrAbove, isManagerOrAbove } = useAuth();
  const { leaves, pagination, loading, error } = useSelector((state) => state.leaves);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ leaveType: '', startDate: '', endDate: '', reason: '' });

  useEffect(() => {
    dispatch(fetchLeaves({ page: 1, limit: 10 }));
  }, [dispatch]);

  const openCreateModal = () => {
    setForm({ leaveType: '', startDate: '', endDate: '', reason: '' });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.leaveType || !form.startDate || !form.endDate || !form.reason) {
      toast.error('Please fill all fields');
      return;
    }
    try {
      await dispatch(addLeave(form)).unwrap();
      toast.success('Leave request submitted');
      setModalOpen(false);
      dispatch(fetchLeaves({ page: 1, limit: 10 }));
    } catch (err) {
      toast.error(err || 'Failed to submit leave');
    }
  };

  const handleApprove = async (id) => {
    try {
      await dispatch(approveLeave({ id, data: { status: 'approved' } })).unwrap();
      toast.success('Leave approved');
    } catch (err) {
      toast.error(err || 'Failed to approve');
    }
  };

  const handleReject = async (id) => {
    const reason = window.prompt('Rejection reason (optional):');
    try {
      await dispatch(approveLeave({ id, data: { status: 'rejected', rejectionReason: reason } })).unwrap();
      toast.success('Leave rejected');
    } catch (err) {
      toast.error(err || 'Failed to reject');
    }
  };

  const columns = [
    { key: 'employee', label: 'Employee', render: (row) => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-xs font-medium text-indigo-700 dark:text-indigo-400">
          {getInitials(row.employee?.user?.name)}
        </div>
        <div>
          <p className="font-medium text-gray-900 dark:text-white">{row.employee?.user?.name}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{row.employee?.employeeId}</p>
        </div>
      </div>
    )},
    { key: 'leaveType', label: 'Type', render: (row) => (
      <span className="capitalize">{row.leaveType}</span>
    )},
    { key: 'dates', label: 'Dates', render: (row) => (
      <div className="text-sm">
        <p className="text-gray-900 dark:text-white">{formatDate(row.startDate)}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400">to {formatDate(row.endDate)} ({row.totalDays} days)</p>
      </div>
    )},
    { key: 'reason', label: 'Reason', render: (row) => (
      <span className="text-sm text-gray-600 dark:text-gray-400 max-w-[200px] truncate block">{row.reason}</span>
    )},
    { key: 'status', label: 'Status', render: (row) => (
      <div className="flex items-center gap-2">
        <Badge status={row.status} />
        {row.status === 'pending' && isManagerOrAbove && (
          <div className="flex gap-1">
            <button onClick={() => handleApprove(row._id)} className="p-1 rounded text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30">
              <HiOutlineCheck className="w-4 h-4" />
            </button>
            <button onClick={() => handleReject(row._id)} className="p-1 rounded text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30">
              <HiOutlineX className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    )},
  ];

  if (error) return <ErrorState message={error} onRetry={() => dispatch(fetchLeaves({ page: 1, limit: 10 }))} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Leaves</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Manage leave requests</p>
        </div>
        <button onClick={openCreateModal} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg flex items-center gap-2">
          <HiOutlinePlus className="w-4 h-4" /> Request Leave
        </button>
      </div>

      {leaves.length === 0 && !loading ? (
        <EmptyState title="No leave requests" description="No leave requests have been submitted yet." action={openCreateModal} actionText="Request Leave" />
      ) : (
        <Table columns={columns} data={leaves} loading={loading} emptyMessage="No leave requests found" />
      )}

      <Pagination page={pagination.page} pages={pagination.pages} onPageChange={(p) => dispatch(fetchLeaves({ page: p, limit: 10 }))} />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Request Leave">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Leave Type"
            options={LEAVE_TYPES.map(t => ({ value: t, label: t.charAt(0).toUpperCase() + t.slice(1) }))}
            value={form.leaveType}
            onChange={(v) => setForm({ ...form, leaveType: v })}
            placeholder="Select type"
          />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Date" type="date" value={form.startDate} onChange={(v) => setForm({ ...form, startDate: v })} />
            <Input label="End Date" type="date" value={form.endDate} onChange={(v) => setForm({ ...form, endDate: v })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Reason</label>
            <textarea
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              rows={3}
              className="w-full px-3 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Tell us why you need leave..."
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg">
              Submit Request
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Leaves;
