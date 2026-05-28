const express = require('express');
const router = express.Router();
const { checkIn, checkOut, getMyAttendance, getAllAttendance, getTodayStatus } = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');

router.get('/me', protect, getMyAttendance);
router.get('/today', protect, getTodayStatus);
router.post('/checkin', protect, checkIn);
router.post('/checkout', protect, checkOut);
router.get('/', protect, authorize('super_admin', 'admin', 'manager'), getAllAttendance);

module.exports = router;
