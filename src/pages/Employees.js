import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchEmployees, addEmployee, editEmployee, removeEmployee, fetchEmployeeStats } from '../redux/slices/employeeSlice';
import { fetchDepartments } from '../redux/slices/departmentSlice';
import Table from '../components/Table';
import Pagination from '../components/Pagination';
import SearchInput from '../components/SearchInput';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Select from '../components/Select';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import useDebounce from '../hooks/useDebounce';
import useAuth from '../hooks/useAuth';
import { formatDate, formatCurrency, getInitials, roleBadgeColors } from '../utils/formatters';
import { exportToCSV } from '../utils/csvExport';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineDownload, HiOutlinePencil, HiOutlineTrash, HiOutlineEye, HiOutlineFilter } from 'react-icons/hi';

const Employees = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAdminOrAbove, isManagerOrAbove } = useAuth();
  const { employees, pagination, loading, error } = useSelector((state) => state.employees);
  const { departments } = useSelector((state) => state.departments);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'employee', department: '', position: '', salary: '', phone: '' });

  const debouncedSearch = useDebounce(search);

  const fetchData = useCallback(() => {
    const params = { page: pagination.page, limit: 10 };
    if (debouncedSearch) params.search = debouncedSearch;
    if (statusFilter) params.status = statusFilter;
    if (deptFilter) params.department = deptFilter;
    dispatch(fetchEmployees(params));
  }, [dispatch, pagination.page, debouncedSearch, statusFilter, deptFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => {
    dispatch(fetchDepartments());
    dispatch(fetchEmployeeStats());
  }, [dispatch]);

  const openCreateModal = () => {
    setEditingEmployee(null);
    setForm({ name: '', email: '', password: '', role: 'employee', department: '', position: '', salary: '', phone: '' });
    setModalOpen(true);
  };

  const openEditModal = (emp) => {
    setEditingEmployee(emp);
    setForm({
      name: emp.user?.name || '',
      email: emp.user?.email || '',
      password: '',
      role: emp.user?.role || 'employee',
      department: emp.department?._id || '',
      position: emp.position || '',
      salary: emp.salary?.toString() || '',
      phone: emp.phone || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingEmployee) {
        const data = {};
        if (form.name) data.name = form.name;
        if (form.email) data.email = form.email;
        if (form.position) data.position = form.position;
        if (form.department) data.department = form.department;
        if (form.salary) data.salary = Number(form.salary);
        if (form.phone) data.phone = form.phone;
        if (form.role) data.role = form.role;
        await dispatch(editEmployee({ id: editingEmployee._id, data })).unwrap();
        toast.success('Employee updated');
      } else {
        await dispatch(addEmployee(form)).unwrap();
        toast.success('Employee created');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err || 'Operation failed');
    }
  };

  const handleDelete = async (emp) => {
    if (!window.confirm(`Deactivate ${emp.user?.name}?`)) return;
    try {
      await dispatch(removeEmployee(emp._id)).unwrap();
      toast.success('Employee deactivated');
      fetchData();
    } catch (err) {
      toast.error(err || 'Failed to deactivate');
    }
  };

  const handleExport = () => {
    const data = employees.map(e => ({
      Name: e.user?.name,
      Email: e.user?.email,
      Role: e.user?.role,
      EmployeeId: e.employeeId,
      Department: e.department?.name,
      Position: e.position,
      Salary: e.salary,
      Status: e.status,
    }));
    exportToCSV(data, 'employees.csv');
    toast.success('Exported to CSV');
  };

  const columns = [
    { key: 'name', label: 'Employee', render: (row) => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-xs font-medium text-indigo-700 dark:text-indigo-400">
          {getInitials(row.user?.name)}
        </div>
        <div>
          <p className="font-medium text-gray-900 dark:text-white">{row.user?.name}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{row.user?.email}</p>
        </div>
      </div>
    )},
    { key: 'employeeId', label: 'ID', render: (row) => (
      <span className="text-xs font-mono text-gray-500 dark:text-gray-400">{row.employeeId}</span>
    )},
    { key: 'department', label: 'Department', render: (row) => row.department?.name || '—' },
    { key: 'position', label: 'Position', render: (row) => row.position || '—' },
    { key: 'salary', label: 'Salary', render: (row) => formatCurrency(row.salary) },
    { key: 'role', label: 'Role', render: (row) => (
      <Badge status={row.user?.role}>{row.user?.role?.replace('_', ' ')}</Badge>
    )},
    { key: 'status', label: 'Status', render: (row) => <Badge status={row.status} /> },
    ...(isAdminOrAbove ? [{
      key: 'actions', label: 'Actions', render: (row) => (
        <div className="flex items-center gap-2">
          <button onClick={() => navigate(`/employees/${row._id}`)} className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-gray-100 dark:hover:bg-gray-800">
            <HiOutlineEye className="w-4 h-4" />
          </button>
          <button onClick={() => openEditModal(row)} className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-gray-100 dark:hover:bg-gray-800">
            <HiOutlinePencil className="w-4 h-4" />
          </button>
          <button onClick={() => handleDelete(row)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-gray-100 dark:hover:bg-gray-800">
            <HiOutlineTrash className="w-4 h-4" />
          </button>
        </div>
      ),
    }] : []),
  ];

  if (error) return <ErrorState message={error} onRetry={fetchData} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Employees</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Manage your workforce</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleExport} className="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2">
            <HiOutlineDownload className="w-4 h-4" /> Export
          </button>
          {isAdminOrAbove && (
            <button onClick={openCreateModal} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg flex items-center gap-2">
              <HiOutlinePlus className="w-4 h-4" /> Add Employee
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search employees..." className="flex-1" />
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`px-3 py-2.5 text-sm font-medium rounded-lg border flex items-center gap-2 ${
            showFilters ? 'bg-indigo-50 border-indigo-300 text-indigo-700 dark:bg-indigo-900/30 dark:border-indigo-600 dark:text-indigo-400' : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300'
          }`}
        >
          <HiOutlineFilter className="w-4 h-4" /> Filters
        </button>
      </div>

      {showFilters && (
        <div className="flex flex-wrap gap-4 p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700">
          <Select
            label="Status"
            options={[{ value: 'active', label: 'Active' }, { value: 'on_leave', label: 'On Leave' }, { value: 'suspended', label: 'Suspended' }]}
            value={statusFilter}
            onChange={setStatusFilter}
            placeholder="All Statuses"
            className="w-44"
          />
          <Select
            label="Department"
            options={departments.map(d => ({ value: d._id, label: d.name }))}
            value={deptFilter}
            onChange={setDeptFilter}
            placeholder="All Departments"
            className="w-44"
          />
        </div>
      )}

      {employees.length === 0 && !loading ? (
        <EmptyState title="No employees found" description="Try adjusting your search or filters" action={isAdminOrAbove ? openCreateModal : undefined} actionText="Add Employee" />
      ) : (
        <Table columns={columns} data={employees} loading={loading} emptyMessage="No employees match your criteria" />
      )}

      <Pagination page={pagination.page} pages={pagination.pages} onPageChange={(p) => dispatch(fetchEmployees({ ...pagination, page: p }))} />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingEmployee ? 'Edit Employee' : 'Add Employee'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Full Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
            <Input label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />
            {!editingEmployee && <Input label="Password" type="password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} required />}
            <Select
              label="Role"
              options={[
                { value: 'employee', label: 'Employee' },
                { value: 'manager', label: 'Manager' },
                { value: 'admin', label: 'Admin' },
              ]}
              value={form.role}
              onChange={(v) => setForm({ ...form, role: v })}
            />
            <Select
              label="Department"
              options={departments.map(d => ({ value: d._id, label: d.name }))}
              value={form.department}
              onChange={(v) => setForm({ ...form, department: v })}
              placeholder="Select department"
            />
            <Input label="Position" value={form.position} onChange={(v) => setForm({ ...form, position: v })} />
            <Input label="Salary" type="number" value={form.salary} onChange={(v) => setForm({ ...form, salary: v })} />
            <Input label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg">
              {editingEmployee ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Employees;
