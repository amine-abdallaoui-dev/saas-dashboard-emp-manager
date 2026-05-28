const express = require('express');
const router = express.Router();
const { createTask, getTasks, getTask, updateTask, updateTaskStatus, deleteTask } = require('../controllers/taskController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('super_admin', 'admin', 'manager'), createTask);
router.get('/', protect, getTasks);
router.get('/:id', protect, getTask);
router.put('/:id', protect, authorize('super_admin', 'admin', 'manager'), updateTask);
router.put('/:id/status', protect, updateTaskStatus);
router.delete('/:id', protect, authorize('super_admin', 'admin'), deleteTask);

module.exports = router;
