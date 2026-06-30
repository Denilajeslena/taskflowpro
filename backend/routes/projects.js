const express = require('express');
const router = express.Router();
const projectsController = require('../controllers/projectsController');

const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', projectsController.getProjects);
router.get('/:id', projectsController.getProjectById);
router.get('/:id/workload', projectsController.getProjectWorkload);
router.post('/', projectsController.createProject);
router.put('/:id', projectsController.updateProject);
router.delete('/:id', projectsController.deleteProject);

module.exports = router;
