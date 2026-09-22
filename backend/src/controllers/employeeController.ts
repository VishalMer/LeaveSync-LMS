import { Response } from 'express';
import User from '../models/User';
import { AuthRequest } from '../middlewares/authMiddleware';

export const getEmployees = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const employees = await User.find().select('-passwordHash').populate('managerId', 'name email');
    res.status(200).json({ data: employees });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching employees', error });
  }
};

export const updateEmployee = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user?.role !== 'HR') {
      res.status(403).json({ message: 'Not authorized to update employees' });
      return;
    }
    
    const { id } = req.params;
    const { role, managerId, isActive } = req.body;
    
    const employee = await User.findById(id);
    if (!employee) {
      res.status(404).json({ message: 'Employee not found' });
      return;
    }

    if (role !== undefined) employee.role = role;
    if (managerId !== undefined) employee.managerId = managerId || null;
    if (isActive !== undefined) employee.isActive = isActive;

    await employee.save();

    const updated = await User.findById(id).select('-passwordHash').populate('managerId', 'name email');
    res.status(200).json({ message: 'Employee updated successfully', data: updated });
  } catch (error) {
    res.status(500).json({ message: 'Error updating employee', error });
  }
};
