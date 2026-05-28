const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Employee = require('./models/Employee');
const Department = require('./models/Department');
const Attendance = require('./models/Attendance');
const Leave = require('./models/Leave');
const Task = require('./models/Task');
const Notification = require('./models/Notification');

const connectDB = require('./config/db');

const seed = async () => {
  try {
    await connectDB();

    await Promise.all([
      User.deleteMany({}),
      Employee.deleteMany({}),
      Department.deleteMany({}),
      Attendance.deleteMany({}),
      Leave.deleteMany({}),
      Task.deleteMany({}),
      Notification.deleteMany({}),
    ]);

    const departments = await Department.insertMany([
      { name: 'Engineering', description: 'Software engineering and development' },
      { name: 'Marketing', description: 'Marketing and brand management' },
      { name: 'Sales', description: 'Sales and business development' },
      { name: 'Human Resources', description: 'HR and talent management' },
      { name: 'Finance', description: 'Financial planning and accounting' },
      { name: 'Operations', description: 'Operations and logistics' },
    ]);

    const users = await User.create([
      { name: 'Super Admin', email: 'admin@company.com', password: 'password123', role: 'super_admin' },
      { name: 'John Manager', email: 'manager@company.com', password: 'password123', role: 'manager' },
      { name: 'Alice Johnson', email: 'alice@company.com', password: 'password123', role: 'employee' },
      { name: 'Bob Smith', email: 'bob@company.com', password: 'password123', role: 'employee' },
      { name: 'Carol Williams', email: 'carol@company.com', password: 'password123', role: 'employee' },
      { name: 'David Brown', email: 'david@company.com', password: 'password123', role: 'employee' },
      { name: 'Emma Davis', email: 'emma@company.com', password: 'password123', role: 'employee' },
      { name: 'Frank Miller', email: 'frank@company.com', password: 'password123', role: 'employee' },
      { name: 'Grace Wilson', email: 'grace@company.com', password: 'password123', role: 'employee' },
      { name: 'Henry Taylor', email: 'henry@company.com', password: 'password123', role: 'employee' },
      { name: 'Ivy Anderson', email: 'ivy@company.com', password: 'password123', role: 'employee' },
      { name: 'Jack Thomas', email: 'jack@company.com', password: 'password123', role: 'employee' },
    ]);

    const positions = ['Software Engineer', 'Senior Developer', 'Marketing Specialist', 'Sales Executive', 'HR Coordinator', 'Financial Analyst', 'DevOps Engineer', 'Product Manager', 'UX Designer', 'Data Analyst'];
    const phonePrefix = ['555-010', '555-011', '555-012', '555-013', '555-014', '555-015', '555-016', '555-017', '555-018', '555-019'];

    const employees = await Promise.all(
      users.slice(2).map(async (user, index) => {
        const deptIndex = index % departments.length;
        const emp = await Employee.create({
          user: user._id,
          employeeId: `EMP2024${String(index + 1).padStart(4, '0')}`,
          department: departments[deptIndex]._id,
          position: positions[index % positions.length],
          salary: 50000 + (index * 5000),
          phone: `${phonePrefix[index]}${String(index).padStart(2, '0')}`,
          address: {
            street: `${100 + index} Business Ave`,
            city: 'San Francisco',
            state: 'CA',
            zip: '94105',
            country: 'USA',
          },
          dateOfBirth: new Date(1980 + index, index % 12, (index % 28) + 1),
          dateOfJoining: new Date(2023, index % 12, (index % 28) + 1),
          emergencyContact: {
            name: `Emergency Contact ${index + 1}`,
            phone: `555-999-${String(index).padStart(4, '0')}`,
            relationship: index % 2 === 0 ? 'Spouse' : 'Parent',
          },
          status: index < 8 ? 'active' : index === 8 ? 'on_leave' : 'active',
        });
        return emp;
      })
    );

    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      if (date.getDay() !== 0 && date.getDay() !== 6) {
        for (const emp of employees.slice(0, 6)) {
          const checkIn = new Date(date);
          checkIn.setHours(8 + Math.floor(Math.random() * 2), Math.floor(Math.random() * 60), 0, 0);

          const checkOut = new Date(date);
          checkOut.setHours(17 + Math.floor(Math.random() * 2), Math.floor(Math.random() * 60), 0, 0);

          const diff = (checkOut - checkIn) / (1000 * 60 * 60);
          const isLate = checkIn.getHours() > 9 || (checkIn.getHours() === 9 && checkIn.getMinutes() > 15);

          await Attendance.create({
            employee: emp._id,
            date,
            checkIn,
            checkOut,
            status: isLate ? 'late' : 'present',
            workingHours: Math.round(diff * 100) / 100,
          });
        }
      }
    }

    const leaveTypes = ['sick', 'casual', 'annual'];
    for (let i = 0; i < 5; i++) {
      const startDate = new Date(today);
      startDate.setDate(startDate.getDate() + 10 + i * 5);

      await Leave.create({
        employee: employees[i % employees.length]._id,
        leaveType: leaveTypes[i % leaveTypes.length],
        startDate,
        endDate: new Date(startDate.getTime() + (2 + i % 3) * 24 * 60 * 60 * 1000),
        reason: `Personal leave reason ${i + 1}`,
        status: i < 2 ? 'approved' : i < 4 ? 'pending' : 'rejected',
        totalDays: 2 + i % 3,
        approvedBy: users[0]._id,
        approvedAt: i < 2 ? new Date() : undefined,
      });
    }

    const priorities = ['low', 'medium', 'high', 'urgent'];
    const taskStatuses = ['pending', 'in_progress', 'completed'];
    const taskTitles = [
      'Update user dashboard UI',
      'Implement API pagination',
      'Fix login redirect bug',
      'Create monthly report',
      'Deploy to staging server',
      'Write unit tests for auth',
      'Optimize database queries',
      'Update employee onboarding docs',
      'Review pull requests',
      'Design new landing page',
    ];

    for (let i = 0; i < 10; i++) {
      const deadline = new Date(today);
      deadline.setDate(deadline.getDate() + 5 + i * 3);

      await Task.create({
        title: taskTitles[i],
        description: `Complete the task: ${taskTitles[i]}. This is an important task that requires attention.`,
        assignedTo: employees[i % employees.length]._id,
        assignedBy: users[i < 2 ? 0 : 1]._id,
        priority: priorities[i % priorities.length],
        status: taskStatuses[i % taskStatuses.length],
        deadline,
        completedAt: i % 3 === 2 ? new Date() : undefined,
      });
    }

    await Notification.create([
      {
        user: users[0]._id,
        type: 'leave_request',
        title: 'Leave Request Pending',
        message: 'There are pending leave requests that need your review.',
      },
      {
        user: users[2]._id,
        type: 'task_assigned',
        title: 'New Task Assigned',
        message: 'You have been assigned a new task: "Update user dashboard UI"',
      },
    ]);

    console.log('Seed data created successfully!');
    console.log('Admin login: admin@company.com / password123');
    console.log('Manager login: manager@company.com / password123');
    console.log('Employee login: alice@company.com / password123 (any employee)');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
