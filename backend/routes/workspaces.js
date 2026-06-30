const express = require('express');
const router = express.Router();
const { 
  getWorkspaces, 
  createWorkspace,
  updateWorkspace,
  deleteWorkspace,
  inviteMember,
  updateMemberRole,
  removeMember
} = require('../controllers/workspacesController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getWorkspaces)
  .post(protect, createWorkspace);

router.route('/:id')
  .put(protect, updateWorkspace)
  .delete(protect, deleteWorkspace);

router.route('/:id/invite')
  .post(protect, inviteMember);

router.route('/:id/members/role')
  .put(protect, updateMemberRole);

router.route('/:id/members/:userId')
  .delete(protect, removeMember);

module.exports = router;
