const express = require('express');
const router = express.Router();
const { getDepartments, createDepartment, updateDepartment, deleteDepartment } = require('../controllers/departmentController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, getDepartments);
router.post('/', protect, authorize('super_admin', 'admin'), createDepartment);
router.put('/:id', protect, authorize('super_admin', 'admin'), updateDepartment);
router.delete('/:id', protect, authorize('super_admin', 'admin'), deleteDepartment);

module.exports = router;
