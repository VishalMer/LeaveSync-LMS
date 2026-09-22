import express from 'express';
import { getHolidays, createHoliday, deleteHoliday } from '../controllers/holidayController';
import { protect } from '../middlewares/authMiddleware';

const router = express.Router();

// All holiday routes are protected
router.use(protect);

router.route('/')
  .get(getHolidays)
  .post(createHoliday);

router.route('/:id')
  .delete(deleteHoliday);

export default router;
