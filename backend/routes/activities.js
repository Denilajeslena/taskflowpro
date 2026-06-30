const express = require('express');
const router = express.Router();
const activitiesController = require('../controllers/activitiesController');

const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/project/:projectId', activitiesController.getActivitiesByProject);
router.get('/task/:taskId', activitiesController.getActivitiesByTask);

module.exports = router;
