const Employee = require('../models/Employee');
const Department = require('../models/Department');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const Task = require('../models/Task');

const getDashboardStats = async (req, res) => {
  try {
    const [
      totalEmployees,
      employeeStatus,
      totalDepartments,
      totalTasks,
      taskStatus,
      pendingLeaves,
      todayAttendance,
    ] = await Promise.all([
      Employee.countDocuments(),
      Employee.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Department.countDocuments({ isActive: true }),
      Task.countDocuments(),
      Task.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Leave.countDocuments({ status: 'pending' }),
      (async () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const total = await Employee.countDocuments({ status: 'active' });
        const present = await Attendance.countDocuments({
          date: today,
          checkOut: { $ne: null },
        });
        return { total, present, absent: total - present };
      })(),
    ]);

    const activeEmployees = employeeStatus.find(s => s._id === 'active')?.count || 0;
    const tasksCompleted = taskStatus.find(s => s._id === 'completed')?.count || 0;
    const tasksPending = taskStatus.find(s => s._id === 'pending')?.count || 0;

    res.json({
      stats: {
        totalEmployees,
        activeEmployees,
        totalDepartments,
        totalTasks,
        tasksCompleted,
        tasksPending,
        pendingLeaves,
        todayAttendance,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMonthlyGrowth = async (req, res) => {
  try {
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
    twelveMonthsAgo.setDate(1);
    twelveMonthsAgo.setHours(0, 0, 0, 0);

    const employees = await Employee.find({
      createdAt: { $gte: twelveMonthsAgo },
    }).select('createdAt');

    const monthlyData = [];
    for (let i = 0; i < 12; i++) {
      const start = new Date(twelveMonthsAgo);
      start.setMonth(start.getMonth() + i);
      const end = new Date(start);
      end.setMonth(end.getMonth() + 1);

      const count = employees.filter(e => {
        const d = new Date(e.createdAt);
        return d >= start && d < end;
      }).length;

      monthlyData.push({
        month: start.toLocaleString('default', { month: 'short' }),
        employees: count,
      });
    }

    res.json({ monthlyData });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getDepartmentDistribution = async (req, res) => {
  try {
    const distribution = await Employee.aggregate([
      {
        $group: { _id: '$department', count: { $sum: 1 } },
      },
      {
        $lookup: {
          from: 'departments',
          localField: '_id',
          foreignField: '_id',
          as: 'department',
        },
      },
      { $unwind: '$department' },
      {
        $project: {
          name: '$department.name',
          count: 1,
        },
      },
    ]);

    res.json({ distribution });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSalaryAnalytics = async (req, res) => {
  try {
    const analytics = await Employee.aggregate([
      {
        $group: {
          _id: null,
          totalSalary: { $sum: '$salary' },
          avgSalary: { $avg: '$salary' },
          minSalary: { $min: '$salary' },
          maxSalary: { $max: '$salary' },
          count: { $sum: 1 },
        },
      },
    ]);

    const byDepartment = await Employee.aggregate([
      {
        $group: {
          _id: '$department',
          total: { $sum: '$salary' },
          avg: { $avg: '$salary' },
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'departments',
          localField: '_id',
          foreignField: '_id',
          as: 'department',
        },
      },
      { $unwind: '$department' },
      {
        $project: {
          department: '$department.name',
          total: 1,
          avg: { $round: ['$avg', 2] },
          count: 1,
        },
      },
    ]);

    res.json({
      analytics: analytics[0] || { totalSalary: 0, avgSalary: 0, minSalary: 0, maxSalary: 0, count: 0 },
      byDepartment,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getDashboardStats, getMonthlyGrowth, getDepartmentDistribution, getSalaryAnalytics };
