const express = require('express');
const router = express.Router();
const { getEmployees, getEmployee, createEmployee, updateEmployee, deleteEmployee, getEmployeeStats } = require('../controllers/employeeController');
const { protect, authorize } = require('../middleware/auth');

router.get('/stats', protect, getEmployeeStats);
router.get('/', protect, getEmployees);
router.get('/:id', protect, getEmployee);
router.post('/', protect, authorize('super_admin', 'admin'), createEmployee);
router.put('/:id', protect, authorize('super_admin', 'admin', 'manager'), updateEmployee);
router.delete('/:id', protect, authorize('super_admin', 'admin'), deleteEmployee);

module.exports = router;
