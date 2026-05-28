import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { doCheckIn, doCheckOut, fetchMyAttendance, fetchTodayStatus } from '../redux/slices/attendanceSlice';
import Table from '../components/Table';
import Pagination from '../components/Pagination';
import Badge from '../components/Badge';
import LoadingSkeleton from '../components/LoadingSkeleton';
import useAuth from '../hooks/useAuth';
import { formatDate, formatDateTime, formatHours } from '../utils/formatters';
import toast from 'react-hot-toast';
import { HiOutlineLogin, HiOutlineLogout, HiOutlineClock } from 'react-icons/hi';

const Attendance = () => {
  const dispatch = useDispatch();
  const { isEmployee } = useAuth();
  const { records, todayStatus, pagination, loading, checkingIn } = useSelector((state) => state.attendance);

  useEffect(() => {
    dispatch(fetchMyAttendance({ page: 1, limit: 10 }));
    dispatch(fetchTodayStatus());
  }, [dispatch]);

  const handleCheckIn = async () => {
    try {
      await dispatch(doCheckIn()).unwrap();
      toast.success('Checked in successfully');
      dispatch(fetchTodayStatus());
    } catch (err) {
      toast.error(err || 'Check-in failed');
    }
  };

  const handleCheckOut = async () => {
    try {
      await dispatch(doCheckOut()).unwrap();
      toast.success('Checked out successfully');
      dispatch(fetchTodayStatus());
    } catch (err) {
      toast.error(err || 'Check-out failed');
    }
  };

  const columns = [
    { key: 'date', label: 'Date', render: (row) => (
      <div>
        <p className="font-medium text-gray-900 dark:text-white">{formatDate(row.date)}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(row.date).toLocaleDateString('en-US', { weekday: 'long' })}</p>
      </div>
    )},
    { key: 'checkIn', label: 'Check In', render: (row) => row.checkIn ? formatDateTime(row.checkIn).split(', ')[1] || '—' : '—' },
    { key: 'checkOut', label: 'Check Out', render: (row) => row.checkOut ? formatDateTime(row.checkOut).split(', ')[1] || '—' : '—' },
    { key: 'status', label: 'Status', render: (row) => <Badge status={row.status} /> },
    { key: 'workingHours', label: 'Hours', render: (row) => formatHours(row.workingHours) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Attendance</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Track your attendance</p>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="w-16 h-16 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
            <HiOutlineClock className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {todayStatus?.checkedIn
                ? todayStatus?.checkedOut
                  ? "Today's shift completed"
                  : 'Currently working'
                : 'Not checked in yet'}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {todayStatus?.checkedIn
                ? `Checked in at ${formatDateTime(todayStatus.attendance?.checkIn).split(', ')[1] || ''}`
                : 'Start your work day by checking in'}
            </p>
          </div>
          <div className="flex gap-3">
            {!todayStatus?.checkedIn && (
              <button
                onClick={handleCheckIn}
                disabled={checkingIn}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg flex items-center gap-2 disabled:opacity-50"
              >
                {checkingIn ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <HiOutlineLogin className="w-4 h-4" />}
                Check In
              </button>
            )}
            {todayStatus?.checkedIn && !todayStatus?.checkedOut && (
              <button
                onClick={handleCheckOut}
                disabled={checkingIn}
                className="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium rounded-lg flex items-center gap-2 disabled:opacity-50"
              >
                {checkingIn ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <HiOutlineLogout className="w-4 h-4" />}
                Check Out
              </button>
            )}
          </div>
        </div>
      </div>

      {loading ? <LoadingSkeleton rows={8} /> : (
        <Table columns={columns} data={records} emptyMessage="No attendance records found" />
      )}

      <Pagination
        page={pagination.page}
        pages={pagination.pages}
        onPageChange={(p) => dispatch(fetchMyAttendance({ page: p, limit: 10 }))}
      />
    </div>
  );
};

export default Attendance;
