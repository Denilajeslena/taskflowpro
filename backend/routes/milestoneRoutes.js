const express = require('express');
const router = express.Router({ mergeParams: true });
const { protect } = require('../middleware/authMiddleware');
const milestonesController = require('../controllers/milestonesController');

router.use(protect);

router.get('/', milestonesController.getMilestonesByProject);
router.post('/', milestonesController.createMilestone);
router.put('/:id', milestonesController.updateMilestone);
router.delete('/:id', milestonesController.deleteMilestone);

module.exports = router;
