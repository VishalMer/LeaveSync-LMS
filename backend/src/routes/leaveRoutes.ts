import express from 'express';
import {
  submitLeaveRequest,
  getMyLeaveRequests,
  getManagerApprovals,
  updateLeaveStatus,
  getAllCompanyLeaves,
  cancelLeaveRequest
} from '../controllers/leaveController';
import { protect, authorize } from '../middlewares/authMiddleware';

const router = express.Router();

// Apply protect middleware to all routes in this file
router.use(protect);

// Employee routes
router.post('/apply', submitLeaveRequest);
router.get('/my-requests', getMyLeaveRequests);
router.delete('/:id/cancel', cancelLeaveRequest);

// Manager & HR routes
router.get('/approvals', authorize('MANAGER', 'HR'), getManagerApprovals);
router.put('/:id/status', authorize('MANAGER', 'HR'), updateLeaveStatus);

// HR only routes
router.get('/all', authorize('HR'), getAllCompanyLeaves);

export default router;
