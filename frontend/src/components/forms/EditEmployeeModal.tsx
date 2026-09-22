import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Modal } from '../modals/Modal';
import { Select } from './Select';
import { Button } from '../common/Button';
import { employeeService } from '../../services/employeeService';
import type { User } from '../../types';

interface EditEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  employee: User | null;
  allEmployees: User[];
}

export function EditEmployeeModal({ isOpen, onClose, onSuccess, employee, allEmployees }: EditEmployeeModalProps) {
  const [managerId, setManagerId] = useState<string>('');
  const [isActive, setIsActive] = useState<string>('true');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (employee) {
      // The populated managerId comes back as an object, but we need the ID string for the select
      const mId = typeof employee.managerId === 'object' ? (employee.managerId as any)._id : employee.managerId;
      setManagerId(mId || '');
      setIsActive(employee.isActive === false ? 'false' : 'true');
    }
  }, [employee]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employee) return;

    try {
      setIsSubmitting(true);
      await employeeService.updateEmployee(employee._id, {
        managerId: managerId || null,
        isActive: isActive === 'true'
      });
      toast.success('Employee updated successfully');
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update employee');
    } finally {
      setIsSubmitting(false);
    }
  };

  const managerOptions = [
    { value: '', label: 'No Manager' },
    ...allEmployees
      .filter(emp => emp._id !== employee?._id && (emp.role === 'MANAGER' || emp.role === 'HR'))
      .map(emp => ({ value: emp._id, label: `${emp.name} (${emp.role})` }))
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Edit ${employee?.name || 'Employee'}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Select
          id="managerId"
          label="Reporting Manager"
          value={managerId}
          onChange={setManagerId}
          options={managerOptions}
        />
        
        <Select
          id="isActive"
          label="Account Status"
          value={isActive}
          onChange={setIsActive}
          options={[
            { value: 'true', label: 'Active' },
            { value: 'false', label: 'Deactivated' }
          ]}
          required
        />

        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}
