const Task = require('../models/Task');
const Employee = require('../models/Employee');
const Notification = require('../models/Notification');
const { paginate } = require('../utils/helpers');

const createTask = async (req, res) => {
  try {
    const { title, description, assignedTo, priority, deadline } = req.body;

    const task = await Task.create({
      title,
      description,
      assignedTo,
      assignedBy: req.user._id,
      priority,
      deadline,
    });

    const populated = await Task.findById(task._id)
      .populate({ path: 'assignedTo', populate: { path: 'user', select: 'name email' } })
      .populate('assignedBy', 'name');

    if (assignedTo) {
      await Notification.create({
        user: populated.assignedTo.user._id,
        type: 'task_assigned',
        title: 'New Task Assigned',
        message: `You have been assigned a new task: "${title}"`,
        relatedTo: { model: 'Task', id: task._id },
      });
    }

    res.status(201).json({ task: populated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getTasks = async (req, res) => {
  try {
    const { page, limit, skip } = paginate(req.query.page, req.query.limit);
    const filter = {};

    if (req.query.status) filter.status = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;

    if (req.user.role === 'employee') {
      const employee = await Employee.findOne({ user: req.user._id });
      if (employee) filter.assignedTo = employee._id;
    }

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate({ path: 'assignedTo', populate: { path: 'user', select: 'name email avatar' } })
        .populate('assignedBy', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Task.countDocuments(filter),
    ]);

    res.json({
      tasks,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate({ path: 'assignedTo', populate: { path: 'user', select: 'name email avatar' } })
      .populate('assignedBy', 'name');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const { title, description, priority, deadline } = req.body;
    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (priority) task.priority = priority;
    if (deadline) task.deadline = deadline;

    await task.save();

    const populated = await Task.findById(task._id)
      .populate({ path: 'assignedTo', populate: { path: 'user', select: 'name email' } })
      .populate('assignedBy', 'name');

    res.json({ task: populated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const task = await Task.findById(req.params.id)
      .populate({ path: 'assignedTo', populate: { path: 'user', select: 'name' } });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    task.status = status;
    if (status === 'completed') {
      task.completedAt = new Date();
    }
    await task.save();

    if (status === 'completed' && task.assignedTo) {
      await Notification.create({
        user: task.assignedBy,
        type: 'task_completed',
        title: 'Task Completed',
        message: `${task.assignedTo.user.name} completed task: "${task.title}"`,
        relatedTo: { model: 'Task', id: task._id },
      });
    }

    res.json({ task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createTask, getTasks, getTask, updateTask, updateTaskStatus, deleteTask };
