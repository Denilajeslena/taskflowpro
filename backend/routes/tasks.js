const express = require('express');
const router = express.Router();
const tasksController = require('../controllers/tasksController');

const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/project/:projectId', tasksController.getTasksByProject);
router.post('/', tasksController.createTask);
router.put('/bulk-update', tasksController.bulkUpdateTasks);
router.post('/:id/duplicate', tasksController.duplicateTask);
router.put('/:id/archive', tasksController.archiveTask);
router.put('/:id/restore', tasksController.restoreTask);
router.put('/:id', tasksController.updateTask);
router.delete('/:id', tasksController.deleteTask);

module.exports = router;
