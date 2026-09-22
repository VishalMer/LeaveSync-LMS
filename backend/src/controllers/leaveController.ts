import { Response } from 'express';
import LeaveRequest from '../models/LeaveRequest';
import LeaveBalance from '../models/LeaveBalance';
import { AuthRequest } from '../middlewares/authMiddleware';

import Holiday from '../models/Holiday';

// Helper: Calculate working days between two dates (excludes weekends and holidays)
async function calculateWorkingDays(startDate: Date, endDate: Date): Promise<number> {
  // Strip time for accurate boundary checks
  const start = new Date(startDate);
  start.setUTCHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setUTCHours(23, 59, 59, 999);

  const holidays = await Holiday.find({
    date: { $gte: start, $lte: end }
  });
  const holidayDates = holidays.map(h => {
    const d = new Date(h.date);
    return d.toISOString().split('T')[0];
  });

  let count = 0;
  const current = new Date(startDate);
  current.setUTCHours(0, 0, 0, 0);
  
  while (current <= end) {
    const dayOfWeek = current.getDay();
    const dateString = current.toISOString().split('T')[0];
    
    if (dayOfWeek !== 0 && dayOfWeek !== 6 && !holidayDates.includes(dateString)) {
      count++;
    }
    current.setDate(current.getDate() + 1);
  }
  return count;
}

// Employee: Submit Leave Request
export const submitLeaveRequest = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;
    const user = req.user;

    if (!user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // e.g., Ramesh applying for leave
    if (start > end) {
      res.status(400).json({ message: 'End date must be after start date.' });
      return;
    }

    const daysRequested = await calculateWorkingDays(start, end);

    if (daysRequested === 0) {
      res.status(400).json({ message: 'Selected dates fall on weekends. Please choose working days.' });
      return;
    }

    const balance = await LeaveBalance.findOne({ userId: user._id, leaveType });

    if (!balance) {
      res.status(404).json({ message: 'Leave balance record not found for this leave type.' });
      return;
    }

    if (balance.available < daysRequested) {
      res.status(400).json({ message: `Insufficient balance. You requested ${daysRequested} days, but only have ${balance.available} available.` });
      return;
    }

    // Check for overlapping leave requests
    const overlapping = await LeaveRequest.findOne({
      userId: user._id,
      status: { $in: ['PENDING', 'APPROVED'] },
      $or: [
        { startDate: { $lte: end }, endDate: { $gte: start } }
      ]
    });

    if (overlapping) {
      res.status(400).json({ message: 'You already have a leave request for overlapping dates.' });
      return;
    }

    const newRequest = new LeaveRequest({
      userId: user._id,
      managerId: user.managerId,
      leaveType,
      startDate: start,
      endDate: end,
      reason
    });

    await newRequest.save();

    res.status(201).json({ message: 'Leave request submitted successfully', data: newRequest });
  } catch (error) {
    res.status(500).json({ message: 'Error submitting leave request', error });
  }
};

// Employee: Get My Leave Requests
export const getMyLeaveRequests = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const requests = await LeaveRequest.find({ userId: user._id }).sort({ appliedAt: -1 });
    res.status(200).json({ data: requests });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching leave requests', error });
  }
};

// Manager/HR: Get Approvals
export const getManagerApprovals = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    let filter: Record<string, unknown>;

    if (user.role === 'HR') {
      // HR can see all pending requests across the company
      filter = { status: 'PENDING' };
    } else {
      // Managers can only see pending requests from their direct reports
      filter = { managerId: user._id, status: 'PENDING' };
    }

    const requests = await LeaveRequest.find(filter).populate('userId', 'name email').sort({ appliedAt: -1 });
    res.status(200).json({ data: requests });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching approvals', error });
  }
};

// Manager/HR: Update Leave Status
export const updateLeaveStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const user = req.user;

    if (!user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    if (!['APPROVED', 'REJECTED'].includes(status)) {
      res.status(400).json({ message: 'Invalid status update.' });
      return;
    }

    const leaveReq = await LeaveRequest.findById(id);
    if (!leaveReq) {
      res.status(404).json({ message: 'Leave request not found.' });
      return;
    }

    if (leaveReq.status !== 'PENDING') {
      res.status(400).json({ message: 'Leave request is already processed.' });
      return;
    }

    // Only allow assigned manager or HR (e.g., Bhavya from HR) to update
    if (user.role === 'MANAGER' && leaveReq.managerId?.toString() !== user._id.toString()) {
      res.status(403).json({ message: 'Not authorized to update this leave request.' });
      return;
    }

    leaveReq.status = status;

    if (status === 'APPROVED') {
      const daysRequested = await calculateWorkingDays(leaveReq.startDate, leaveReq.endDate);

      const balance = await LeaveBalance.findOne({ userId: leaveReq.userId, leaveType: leaveReq.leaveType });
      if (balance) {
        if (balance.available < daysRequested) {
          res.status(400).json({ message: 'Employee has insufficient leave balance to approve this request.' });
          return;
        }
        balance.used += daysRequested;
        balance.available -= daysRequested;
        await balance.save();
      }
    }

    await leaveReq.save();
    res.status(200).json({ message: `Leave request ${status.toLowerCase()} successfully`, data: leaveReq });
  } catch (error) {
    res.status(500).json({ message: 'Error updating leave status', error });
  }
};

// HR: Get All Company Leaves
export const getAllCompanyLeaves = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const requests = await LeaveRequest.find().populate('userId', 'name email').sort({ appliedAt: -1 });
    res.status(200).json({ data: requests });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching company leaves', error });
  }
};

// Employee: Cancel a pending leave request
export const cancelLeaveRequest = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const user = req.user;

    if (!user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const leaveReq = await LeaveRequest.findById(id);
    if (!leaveReq) {
      res.status(404).json({ message: 'Leave request not found.' });
      return;
    }

    if (leaveReq.userId.toString() !== user._id.toString()) {
      res.status(403).json({ message: 'You can only cancel your own leave requests.' });
      return;
    }

    if (leaveReq.status !== 'PENDING') {
      res.status(400).json({ message: 'Only pending leave requests can be cancelled.' });
      return;
    }

    await LeaveRequest.findByIdAndDelete(id);
    res.status(200).json({ message: 'Leave request cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error cancelling leave request', error });
  }
};
