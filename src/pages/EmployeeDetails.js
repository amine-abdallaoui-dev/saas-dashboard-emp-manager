import React, { useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchEmployee, clearEmployee } from '../redux/slices/employeeSlice';
import Badge from '../components/Badge';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorState from '../components/ErrorState';
import useAuth from '../hooks/useAuth';
import { formatDate, formatCurrency, formatDateTime, getInitials } from '../utils/formatters';
import { HiOutlineArrowLeft, HiOutlineMail, HiOutlinePhone, HiOutlineCalendar, HiOutlineCurrencyDollar, HiOutlineBriefcase, HiOutlineLocationMarker } from 'react-icons/hi';

const EmployeeDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAdminOrAbove } = useAuth();
  const { employee, detailLoading, error } = useSelector((state) => state.employees);

  useEffect(() => {
    dispatch(fetchEmployee(id));
    return () => { dispatch(clearEmployee()); };
  }, [dispatch, id]);

  if (detailLoading) return <div className="space-y-4"><LoadingSkeleton type="card" /><LoadingSkeleton rows={8} /></div>;
  if (error) return <ErrorState message={error} onRetry={() => dispatch(fetchEmployee(id))} />;
  if (!employee) return <ErrorState message="Employee not found" />;

  const info = [
    { label: 'Email', value: employee.user?.email, icon: HiOutlineMail },
    { label: 'Phone', value: employee.phone || '—', icon: HiOutlinePhone },
    { label: 'Position', value: employee.position || '—', icon: HiOutlineBriefcase },
    { label: 'Department', value: employee.department?.name || '—', icon: HiOutlineBriefcase },
    { label: 'Salary', value: formatCurrency(employee.salary), icon: HiOutlineCurrencyDollar },
    { label: 'Date of Joining', value: formatDate(employee.dateOfJoining), icon: HiOutlineCalendar },
    { label: 'Date of Birth', value: formatDate(employee.dateOfBirth), icon: HiOutlineCalendar },
    { label: 'Employee ID', value: employee.employeeId, icon: HiOutlineBriefcase },
  ];

  return (
    <div className="space-y-6">
      <button onClick={() => navigate('/employees')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
        <HiOutlineArrowLeft className="w-4 h-4" /> Back to Employees
      </button>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex flex-col sm:flex-row items-start gap-5">
          <div className="w-16 h-16 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center">
            <span className="text-xl font-bold text-indigo-700 dark:text-indigo-400">{getInitials(employee.user?.name)}</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{employee.user?.name}</h1>
              <Badge status={employee.status} />
              <Badge status={employee.user?.role}>{employee.user?.role?.replace('_', ' ')}</Badge>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{employee.position} • {employee.department?.name}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {info.map((item) => (
          <div key={item.label} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center gap-3">
              <item.icon className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">{item.label}</p>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{item.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {employee.address && (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center gap-2 mb-3">
            <HiOutlineLocationMarker className="w-5 h-5 text-gray-400" />
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Address</h3>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {employee.address.street && `${employee.address.street}, `}
            {employee.address.city && `${employee.address.city}, `}
            {employee.address.state && `${employee.address.state} `}
            {employee.address.zip && `${employee.address.zip}`}
            {employee.address.country && `, ${employee.address.country}`}
          </p>
        </div>
      )}

      {employee.emergencyContact?.name && (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Emergency Contact</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Name</p>
              <p className="text-sm font-medium text-gray-900 dark:text-white">{employee.emergencyContact.name}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Phone</p>
              <p className="text-sm font-medium text-gray-900 dark:text-white">{employee.emergencyContact.phone}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Relationship</p>
              <p className="text-sm font-medium text-gray-900 dark:text-white">{employee.emergencyContact.relationship}</p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Account Info</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Created</p>
            <p className="text-sm font-medium text-gray-900 dark:text-white">{formatDateTime(employee.createdAt)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Last Updated</p>
            <p className="text-sm font-medium text-gray-900 dark:text-white">{formatDateTime(employee.updatedAt)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Active</p>
            <p className="text-sm font-medium text-gray-900 dark:text-white">{employee.user?.isActive ? 'Yes' : 'No'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDetails;
