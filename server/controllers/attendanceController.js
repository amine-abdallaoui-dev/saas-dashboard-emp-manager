const Attendance = require('../models/Attendance');
const Employee = require('../models/Employee');
const { calculateWorkingHours, paginate } = require('../utils/helpers');

const checkIn = async (req, res) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      return res.status(404).json({ message: 'Employee profile not found' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existing = await Attendance.findOne({
      employee: employee._id,
      date: today,
    });

    if (existing) {
      return res.status(400).json({ message: 'Already checked in today' });
    }

    const now = new Date();
    const lateThreshold = new Date(today);
    lateThreshold.setHours(9, 15, 0, 0);

    const status = now > lateThreshold ? 'late' : 'present';

    const attendance = await Attendance.create({
      employee: employee._id,
      date: today,
      checkIn: now,
      status,
    });

    res.status(201).json({ attendance });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const checkOut = async (req, res) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      return res.status(404).json({ message: 'Employee profile not found' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await Attendance.findOne({
      employee: employee._id,
      date: today,
      checkOut: null,
    });

    if (!attendance) {
      return res.status(400).json({ message: 'No active check-in found' });
    }

    attendance.checkOut = new Date();
    attendance.workingHours = calculateWorkingHours(attendance.checkIn, attendance.checkOut);

    const fullDay = 8;
    if (attendance.workingHours < fullDay && attendance.status !== 'late') {
      attendance.status = 'half_day';
    }

    await attendance.save();
    res.json({ attendance });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyAttendance = async (req, res) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      return res.status(404).json({ message: 'Employee profile not found' });
    }

    const { page, limit, skip } = paginate(req.query.page, req.query.limit);
    const filter = { employee: employee._id };

    if (req.query.startDate) {
      filter.date = { $gte: new Date(req.query.startDate) };
    }
    if (req.query.endDate) {
      filter.date = { ...filter.date, $lte: new Date(req.query.endDate) };
    }

    const [records, total] = await Promise.all([
      Attendance.find(filter).sort({ date: -1 }).skip(skip).limit(limit),
      Attendance.countDocuments(filter),
    ]);

    res.json({
      records,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllAttendance = async (req, res) => {
  try {
    const { page, limit, skip } = paginate(req.query.page, req.query.limit);
    const filter = {};

    if (req.query.employeeId) filter.employee = req.query.employeeId;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.startDate) filter.date = { $gte: new Date(req.query.startDate) };
    if (req.query.endDate) filter.date = { ...filter.date, $lte: new Date(req.query.endDate) };

    const [records, total] = await Promise.all([
      Attendance.find(filter)
        .populate({ path: 'employee', populate: { path: 'user', select: 'name email avatar' } })
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit),
      Attendance.countDocuments(filter),
    ]);

    res.json({
      records,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getTodayStatus = async (req, res) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      return res.status(404).json({ message: 'Not an employee' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await Attendance.findOne({
      employee: employee._id,
      date: today,
    });

    res.json({
      checkedIn: !!attendance,
      checkedOut: attendance?.checkOut ? true : false,
      attendance,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { checkIn, checkOut, getMyAttendance, getAllAttendance, getTodayStatus };
