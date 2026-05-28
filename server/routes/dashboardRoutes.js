const express = require('express');
const router = express.Router();
const { getDashboardStats, getMonthlyGrowth, getDepartmentDistribution, getSalaryAnalytics } = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');

router.get('/stats', protect, getDashboardStats);
router.get('/monthly-growth', protect, getMonthlyGrowth);
router.get('/department-distribution', protect, getDepartmentDistribution);
router.get('/salary-analytics', protect, getSalaryAnalytics);

module.exports = router;
