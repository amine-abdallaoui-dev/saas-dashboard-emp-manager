import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDashboardStats, fetchMonthlyGrowth, fetchDepartmentDistribution, fetchSalaryAnalytics } from '../redux/slices/dashboardSlice';
import StatCard from '../components/StatCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorState from '../components/ErrorState';
import { formatCurrency } from '../utils/formatters';
import { HiOutlineUserGroup, HiOutlineOfficeBuilding, HiOutlineClipboardList, HiOutlineCalendar, HiOutlineCurrencyDollar, HiOutlineCheckCircle } from 'react-icons/hi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#84cc16'];

const Dashboard = () => {
  const dispatch = useDispatch();
  const { stats, monthlyData, departmentDistribution, salaryAnalytics, salaryByDepartment, loading, error } = useSelector((state) => state.dashboard);

  useEffect(() => {
    dispatch(fetchDashboardStats());
    dispatch(fetchMonthlyGrowth());
    dispatch(fetchDepartmentDistribution());
    dispatch(fetchSalaryAnalytics());
  }, [dispatch]);

  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Dashboard</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Overview of your company</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <LoadingSkeleton key={i} type="card" />)
        ) : (
          <>
            <StatCard
              title="Total Employees"
              value={stats?.totalEmployees || 0}
              icon={HiOutlineUserGroup}
              color="indigo"
              subtitle={`${stats?.activeEmployees || 0} active`}
            />
            <StatCard
              title="Departments"
              value={stats?.totalDepartments || 0}
              icon={HiOutlineOfficeBuilding}
              color="green"
            />
            <StatCard
              title="Total Tasks"
              value={stats?.totalTasks || 0}
              icon={HiOutlineClipboardList}
              color="blue"
              subtitle={`${stats?.tasksCompleted || 0} completed`}
            />
            <StatCard
              title="Pending Leaves"
              value={stats?.pendingLeaves || 0}
              icon={HiOutlineCalendar}
              color="orange"
            />
            <StatCard
              title="Today Present"
              value={stats?.todayAttendance?.present || 0}
              icon={HiOutlineCheckCircle}
              color="green"
              subtitle={`out of ${stats?.todayAttendance?.total || 0} employees`}
            />
            <StatCard
              title="Today Absent"
              value={stats?.todayAttendance?.absent || 0}
              icon={HiOutlineUserGroup}
              color="red"
            />
            <StatCard
              title="Avg Salary"
              value={salaryAnalytics ? formatCurrency(salaryAnalytics.avgSalary) : '$0'}
              icon={HiOutlineCurrencyDollar}
              color="purple"
            />
            <StatCard
              title="Payroll Total"
              value={salaryAnalytics ? formatCurrency(salaryAnalytics.totalSalary) : '$0'}
              icon={HiOutlineCurrencyDollar}
              color="indigo"
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {loading ? (
          <>
            <LoadingSkeleton type="chart" />
            <LoadingSkeleton type="chart" />
          </>
        ) : (
          <>
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Monthly Employee Growth</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9ca3af' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} />
                  <Tooltip
                    contentStyle={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                    labelStyle={{ fontWeight: 600 }}
                  />
                  <Bar dataKey="employees" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Department Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={departmentDistribution}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    innerRadius={60}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {departmentDistribution.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Salary by Department</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={salaryByDepartment} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis type="number" tick={{ fontSize: 12, fill: '#9ca3af' }} />
                  <YAxis dataKey="department" type="category" tick={{ fontSize: 12, fill: '#9ca3af' }} width={100} />
                  <Tooltip
                    contentStyle={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                    formatter={(v) => formatCurrency(v)}
                  />
                  <Bar dataKey="total" fill="#6366f1" radius={[0, 4, 4, 0]} name="Total Salary" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Salary Analytics</h3>
              {salaryAnalytics ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-800">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Average Salary</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">{formatCurrency(salaryAnalytics.avgSalary)}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-800">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Minimum Salary</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">{formatCurrency(salaryAnalytics.minSalary)}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-800">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Maximum Salary</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">{formatCurrency(salaryAnalytics.maxSalary)}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Total Payroll</span>
                    <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{formatCurrency(salaryAnalytics.totalSalary)}</span>
                  </div>
                </div>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-sm text-gray-400">No data</div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
