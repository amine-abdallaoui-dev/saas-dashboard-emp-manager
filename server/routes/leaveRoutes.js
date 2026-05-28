const express = require('express');
const router = express.Router();
const { createLeave, getLeaves, updateLeaveStatus, getMyLeaves } = require('../controllers/leaveController');
const { protect, authorize } = require('../middleware/auth');

router.get('/my', protect, getMyLeaves);
router.post('/', protect, createLeave);
router.get('/', protect, getLeaves);
router.put('/:id/status', protect, authorize('super_admin', 'admin', 'manager'), updateLeaveStatus);

module.exports = router;
