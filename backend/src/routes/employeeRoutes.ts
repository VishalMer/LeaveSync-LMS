import express from 'express';
import { getEmployees, updateEmployee } from '../controllers/employeeController';
import { protect } from '../middlewares/authMiddleware';

const router = express.Router();

// All employee routes are protected
router.use(protect);

router.route('/')
  .get(getEmployees);

router.route('/:id')
  .put(updateEmployee);

export default router;
