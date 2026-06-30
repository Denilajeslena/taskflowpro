const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const invitationController = require('../controllers/invitationController');

// Public route to get invitation details by token
router.get('/:token', invitationController.getInvitation);

// Private routes
router.use(protect);

router.post('/', invitationController.inviteMember);
router.post('/:token/accept', invitationController.acceptInvitation);
router.get('/project/:projectId', invitationController.getProjectInvitations);
router.post('/:id/resend', invitationController.resendInvitation);
router.post('/:id/cancel', invitationController.cancelInvitation);

module.exports = router;
