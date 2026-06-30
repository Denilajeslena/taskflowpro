const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');

const { protect } = require('../middleware/authMiddleware');

router.use(protect);

// Global Workspace Analytics
router.get('/workspace/:workspaceId/summary', analyticsController.getWorkspaceSummary);
router.get('/workspace/:workspaceId/analytics', analyticsController.getWorkspaceAnalytics);
router.get('/workspace/:workspaceId/team', analyticsController.getWorkspaceTeamAnalytics);

// Project Analytics
router.get('/:projectId/summary', analyticsController.getExecutiveSummary);
router.get('/:projectId/productivity', analyticsController.getProductivity);
router.get('/:projectId/team', analyticsController.getTeamWorkload);
router.get('/:projectId/burndown', analyticsController.getBurndown);

module.exports = router;
