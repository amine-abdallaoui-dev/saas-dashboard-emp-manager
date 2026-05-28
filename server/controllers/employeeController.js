const Employee = require('../models/Employee');
const User = require('../models/User');
const { generateEmployeeId, paginate, buildFilter } = require('../utils/helpers');

const getEmployees = async (req, res) => {
  try {
    const { page, limit, skip } = paginate(req.query.page, req.query.limit);
    const filter = buildFilter(req.query, ['search', 'department', 'status', 'position']);

    const [employees, total] = await Promise.all([
      Employee.find(filter)
        .populate('user', 'name email avatar role')
        .populate('department', 'name')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      Employee.countDocuments(filter),
    ]);

    res.json({
      employees,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id)
      .populate('user', 'name email avatar role isActive')
      .populate('department', 'name description');

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    res.json({ employee });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createEmployee = async (req, res) => {
  try {
    const { name, email, password, role, department, position, salary, phone } = req.body;

    const user = await User.create({ name, email, password, role: role || 'employee' });

    const employee = await Employee.create({
      user: user._id,
      employeeId: generateEmployeeId(),
      department,
      position,
      salary,
      phone,
    });

    const populated = await Employee.findById(employee._id)
      .populate('user', 'name email avatar role')
      .populate('department', 'name');

    res.status(201).json({ employee: populated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const updateFields = ['department', 'position', 'salary', 'phone', 'address', 'status', 'dateOfBirth', 'emergencyContact'];
    updateFields.forEach(field => {
      if (req.body[field] !== undefined) {
        employee[field] = req.body[field];
      }
    });

    await employee.save();

    if (req.body.name || req.body.email) {
      await User.findByIdAndUpdate(employee.user, {
        ...(req.body.name && { name: req.body.name }),
        ...(req.body.email && { email: req.body.email }),
      });
    }

    const populated = await Employee.findById(employee._id)
      .populate('user', 'name email avatar role')
      .populate('department', 'name');

    res.json({ employee: populated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    await User.findByIdAndUpdate(employee.user, { isActive: false });
    employee.status = 'suspended';
    await employee.save();

    res.json({ message: 'Employee deactivated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getEmployeeStats = async (req, res) => {
  try {
    const stats = await Employee.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const total = await Employee.countDocuments();
    const active = stats.find(s => s._id === 'active')?.count || 0;
    const onLeave = stats.find(s => s._id === 'on_leave')?.count || 0;
    const suspended = stats.find(s => s._id === 'suspended')?.count || 0;

    res.json({ total, active, onLeave, suspended });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getEmployees, getEmployee, createEmployee, updateEmployee, deleteEmployee, getEmployeeStats };
