import { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { Modal } from '../modals/Modal';
import { Input } from './Input';
import { Select } from './Select';
import { Textarea } from './Textarea';
import { Button } from '../common/Button';
import { leaveService } from '../../services/leaveService';
import type { LeaveBalance, LeaveType } from '../../types';
import { calculateDays, formatLeaveType } from '../../utils/format';

interface ApplyLeaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  balances: LeaveBalance[];
}

export function ApplyLeaveModal({ isOpen, onClose, onSuccess, balances }: ApplyLeaveModalProps) {
  const [leaveType, setLeaveType] = useState<string>('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const days = useMemo(() => {
    if (startDate && endDate) {
      return calculateDays(startDate, endDate);
    }
    return 0;
  }, [startDate, endDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveType || !startDate || !endDate || !reason) {
      toast.error('All fields are required');
      return;
    }
    if (new Date(endDate) < new Date(startDate)) {
      toast.error('End date cannot be before start date');
      return;
    }
    if (reason.length < 10) {
      toast.error('Reason must be at least 10 characters long');
      return;
    }

    setIsLoading(true);
    try {
      const response = await leaveService.applyLeave({
        leaveType: leaveType as LeaveType,
        startDate,
        endDate,
        reason
      });
      toast.success(response.message || 'Leave applied successfully');
      onSuccess();
      onClose();
      // Reset form
      setLeaveType('');
      setStartDate('');
      setEndDate('');
      setReason('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to apply leave');
    } finally {
      setIsLoading(false);
    }
  };

  const leaveTypeOptions = balances.map(b => ({
    value: b.leaveType,
    label: `${formatLeaveType(b.leaveType)} (${b.available} available)`
  }));

  const footer = (
    <div className="flex justify-end space-x-3 w-full">
      <Button variant="secondary" onClick={onClose} disabled={isLoading}>
        Cancel
      </Button>
      <Button variant="primary" onClick={handleSubmit} isLoading={isLoading}>
        Submit Request
      </Button>
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Apply for Leave" footer={footer}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Select
          id="leaveType"
          label="Leave Type"
          options={[
            { value: '', label: 'Select leave type' },
            ...leaveTypeOptions
          ]}
          value={leaveType}
          onChange={setLeaveType}
          required
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            id="startDate"
            label="Start Date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
          <Input
            id="endDate"
            label="End Date"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            required
          />
        </div>
        {days > 0 && (
          <p className="text-sm text-gray-600 font-medium">
            Duration: {days} working day(s)
          </p>
        )}
        <Textarea
          id="reason"
          label="Reason"
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          required
          hint="Minimum 10 characters required"
        />
      </form>
    </Modal>
  );
}
