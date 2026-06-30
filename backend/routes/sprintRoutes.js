const express = require('express');
const router = express.Router({ mergeParams: true });
const { protect } = require('../middleware/authMiddleware');
const sprintsController = require('../controllers/sprintsController');

router.use(protect);

router.get('/', sprintsController.getSprintsByProject);
router.post('/', sprintsController.createSprint);
router.put('/:id', sprintsController.updateSprint);
router.delete('/:id', sprintsController.deleteSprint);

module.exports = router;
