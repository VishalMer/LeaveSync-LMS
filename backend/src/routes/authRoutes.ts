import express from 'express';
import { registerUser, loginUser, logoutUser, getMe } from '../controllers/authController';
import { protect } from '../middlewares/authMiddleware';

const router = express.Router();

// Route: POST /api/auth/register
router.post('/register', registerUser);

// Route: POST /api/auth/login
router.post('/login', loginUser);

// Route: POST /api/auth/logout
router.post('/logout', logoutUser);

// Route: GET /api/auth/me (protected)
router.get('/me', protect, getMe);

export default router;