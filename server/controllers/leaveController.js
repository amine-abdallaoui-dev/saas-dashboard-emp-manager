const Leave = require('../models/Leave');
const Employee = require('../models/Employee');
const Notification = require('../models/Notification');
const { calculateLeaveDays, paginate } = require('../utils/helpers');

const createLeave = async (req, res) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      return res.status(404).json({ message: 'Employee profile not found' });
    }

    const { leaveType, startDate, endDate, reason } = req.body;
    const totalDays = calculateLeaveDays(startDate, endDate);

    if (totalDays <= 0) {
      return res.status(400).json({ message: 'Invalid date range' });
    }

    const leave = await Leave.create({
      employee: employee._id,
      leaveType,
      startDate,
      endDate,
      reason,
      totalDays,
    });

    const populated = await Leave.findById(leave._id)
      .populate({ path: 'employee', populate: { path: 'user', select: 'name' } });

    const admins = await Employee.find({}).populate('user', 'role');
    const managerUsers = admins
      .filter(e => ['super_admin', 'admin', 'manager'].includes(e.user.role))
      .map(e => e.user._id);

    await Notification.insertMany(
      managerUsers.map(userId => ({
        user: userId,
        type: 'leave_request',
        title: 'New Leave Request',
        message: `${populated.employee.user.name} requested ${leaveType} leave for ${totalDays} day(s)`,
        relatedTo: { model: 'Leave', id: leave._id },
      }))
    );

    res.status(201).json({ leave: populated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getLeaves = async (req, res) => {
  try {
    const { page, limit, skip } = paginate(req.query.page, req.query.limit);
    const filter = {};

    if (req.user.role === 'employee') {
      const employee = await Employee.findOne({ user: req.user._id });
      if (employee) filter.employee = employee._id;
    }

    if (req.query.status) filter.status = req.query.status;
    if (req.query.leaveType) filter.leaveType = req.query.leaveType;

    const [leaves, total] = await Promise.all([
      Leave.find(filter)
        .populate({ path: 'employee', populate: { path: 'user', select: 'name email avatar' } })
        .populate('approvedBy', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Leave.countDocuments(filter),
    ]);

    res.json({
      leaves,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateLeaveStatus = async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;

    const leave = await Leave.findById(req.params.id)
      .populate({ path: 'employee', populate: { path: 'user', select: 'name' } });

    if (!leave) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({ message: 'Leave already processed' });
    }

    leave.status = status;
    if (status === 'approved') {
      leave.approvedBy = req.user._id;
      leave.approvedAt = new Date();
    }
    if (status === 'rejected' && rejectionReason) {
      leave.rejectionReason = rejectionReason;
    }
    await leave.save();

    const notifType = status === 'approved' ? 'leave_approved' : 'leave_rejected';
    const notifTitle = status === 'approved' ? 'Leave Approved' : 'Leave Rejected';
    const notifMsg = status === 'approved'
      ? `Your ${leave.leaveType} leave from ${leave.startDate.toISOString().split('T')[0]} to ${leave.endDate.toISOString().split('T')[0]} has been approved`
      : `Your ${leave.leaveType} leave request has been rejected${rejectionReason ? `: ${rejectionReason}` : ''}`;

    await Notification.create({
      user: leave.employee.user._id,
      type: notifType,
      title: notifTitle,
      message: notifMsg,
      relatedTo: { model: 'Leave', id: leave._id },
    });

    res.json({ leave });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyLeaves = async (req, res) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      return res.status(404).json({ message: 'Employee profile not found' });
    }

    const { page, limit, skip } = paginate(req.query.page, req.query.limit);

    const [leaves, total] = await Promise.all([
      Leave.find({ employee: employee._id }).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Leave.countDocuments({ employee: employee._id }),
    ]);

    res.json({
      leaves,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createLeave, getLeaves, updateLeaveStatus, getMyLeaves };
