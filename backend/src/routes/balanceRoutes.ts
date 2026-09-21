import express from 'express';
import { getMyBalance, updateEmployeeBalance, getAllBalances } from '../controllers/balanceController';
import { protect, authorize } from '../middlewares/authMiddleware';

const router = express.Router();

// Apply protect middleware to all routes in this file
router.use(protect);

// Employee route
router.get('/my-balance', getMyBalance);

// HR only routes
router.get('/all', authorize('HR'), getAllBalances);
router.put('/update', authorize('HR'), updateEmployeeBalance);

export default router;
