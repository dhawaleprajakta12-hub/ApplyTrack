const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  createApplication,
  getApplications,
  getDashboardStats,
  getApplicationById,
  updateApplication,
  deleteApplication,
} = require('../controllers/applicationController');

const router = express.Router();

// Protect all application routes with JWT
router.use(protect);

router.get('/stats', getDashboardStats);

router.route('/').get(getApplications).post(createApplication);

router
  .route('/:id')
  .get(getApplicationById)
  .put(updateApplication)
  .delete(deleteApplication);

module.exports = router;