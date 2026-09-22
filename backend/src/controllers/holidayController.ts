import { Response } from 'express';
import Holiday from '../models/Holiday';
import { AuthRequest } from '../middlewares/authMiddleware';

export const getHolidays = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const holidays = await Holiday.find().sort({ date: 1 });
    res.status(200).json({ data: holidays });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching holidays', error });
  }
};

export const createHoliday = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, date, type } = req.body;
    if (req.user?.role !== 'HR') {
      res.status(403).json({ message: 'Not authorized to create holidays' });
      return;
    }

    if (!name || !date) {
      res.status(400).json({ message: 'Please provide name and date for the holiday' });
      return;
    }

    const parsedDate = new Date(date);
    // Strip time for uniqueness checking
    parsedDate.setUTCHours(0, 0, 0, 0);

    const existing = await Holiday.findOne({ date: parsedDate });
    if (existing) {
      res.status(400).json({ message: 'A holiday already exists on this date' });
      return;
    }

    const holiday = await Holiday.create({ name, date: parsedDate, type });
    res.status(201).json({ message: 'Holiday created successfully', data: holiday });
  } catch (error) {
    res.status(500).json({ message: 'Error creating holiday', error });
  }
};

export const deleteHoliday = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user?.role !== 'HR') {
      res.status(403).json({ message: 'Not authorized to delete holidays' });
      return;
    }
    const { id } = req.params;
    await Holiday.findByIdAndDelete(id);
    res.status(200).json({ message: 'Holiday deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting holiday', error });
  }
};
