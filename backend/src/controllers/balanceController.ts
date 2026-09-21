import { Response } from 'express';
import LeaveBalance from '../models/LeaveBalance';
import { AuthRequest } from '../middlewares/authMiddleware';

// Employee: Get My Balance
export const getMyBalance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    // Employee (e.g. Jignesh) viewing their balance
    const balances = await LeaveBalance.find({ userId: user._id });
    res.status(200).json({ data: balances });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching balance', error });
  }
};

// HR: Update Employee Balance
export const updateEmployeeBalance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { userId, leaveType, totalAllowance } = req.body;

    if (!userId || !leaveType || totalAllowance === undefined) {
      res.status(400).json({ message: 'Missing required fields: userId, leaveType, or totalAllowance.' });
      return;
    }

    let balance = await LeaveBalance.findOne({ userId, leaveType });

    if (balance) {
      // Update existing
      balance.totalAllowance = totalAllowance;
      balance.available = totalAllowance - balance.used;
      await balance.save();
    } else {
      // Create new balance record (e.g. for a new employee like Ramesh)
      balance = new LeaveBalance({
        userId,
        leaveType,
        totalAllowance,
        used: 0,
        available: totalAllowance
      });
      await balance.save();
    }

    res.status(200).json({ message: 'Balance updated successfully', data: balance });
  } catch (error) {
    res.status(500).json({ message: 'Error updating balance', error });
  }
};

// HR: Get all employees' balances
export const getAllBalances = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const balances = await LeaveBalance.find().populate('userId', 'name email');
    res.status(200).json({ data: balances });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching all balances', error });
  }
};
