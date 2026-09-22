import { useState } from 'react';
import toast from 'react-hot-toast';
import { Modal } from '../modals/Modal';
import { Input } from './Input';
import { Select } from './Select';
import { Button } from '../common/Button';
import { holidayService } from '../../services/holidayService';

interface AddHolidayModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddHolidayModal({ isOpen, onClose, onSuccess }: AddHolidayModalProps) {
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [type, setType] = useState('COMPANY');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setIsSubmitting(true);
      await holidayService.createHoliday({ name, date, type });
      toast.success('Holiday added successfully');
      onSuccess();
      onClose();
      // Reset form
      setName('');
      setDate('');
      setType('COMPANY');
    } catch (error: any) {
      toast.error(error.message || 'Failed to add holiday');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Company Holiday">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="name"
          label="Holiday Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. New Year's Day"
          required
        />
        
        <Input
          id="date"
          type="date"
          label="Date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
        
        <Select
          id="type"
          label="Holiday Type"
          value={type}
          onChange={setType}
          options={[
            { value: 'COMPANY', label: 'Company Holiday' },
            { value: 'NATIONAL', label: 'National Holiday' },
            { value: 'OPTIONAL', label: 'Optional Holiday' }
          ]}
          required
        />

        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Add Holiday
          </Button>
        </div>
      </form>
    </Modal>
  );
}
