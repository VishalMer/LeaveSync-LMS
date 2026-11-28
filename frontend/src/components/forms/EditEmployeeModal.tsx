import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Modal } from '../modals/Modal';
import { Select } from './Select';
import { Button } from '../common/Button';
import { useAuth } from '../../context/AuthContext';
import { employeeService } from '../../services/employeeService';
import type { User, UserRole } from '../../types';

interface EditEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  employee: User | null;
  allEmployees: User[];
}

export function EditEmployeeModal({ isOpen, onClose, onSuccess, employee, allEmployees }: EditEmployeeModalProps) {
  const { user: currentUser } = useAuth();
  const [role, setRole] = useState<UserRole>('EMPLOYEE');
  const [managerId, setManagerId] = useState<string>('');
  const [isActive, setIsActive] = useState<string>('true');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditingSelf = Boolean(currentUser && employee && currentUser._id === employee._id);

  useEffect(() => {
    if (employee && isOpen) {
      // The populated managerId comes back as an object (or null when unassigned)
      const mId =
        employee.managerId && typeof employee.managerId === 'object'
          ? employee.managerId._id
          : employee.managerId;
      setRole(employee.role);
      setManagerId(mId || '');
      setIsActive(employee.isActive === false ? 'false' : 'true');
    }
  }, [employee, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employee) return;

    try {
      setIsSubmitting(true);
      await employeeService.updateEmployee(employee._id, {
        ...(isEditingSelf ? {} : { role, isActive: isActive === 'true' }),
        managerId: managerId || null,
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
      .filter(
        (emp) =>
          emp._id !== employee?._id &&
          (emp.role === 'MANAGER' || emp.role === 'HR') &&
          (emp.isActive !== false || emp._id === managerId),
      )
      .map((emp) => ({
        value: emp._id,
        label: `${emp.name} (${emp.role})${emp.isActive === false ? ' - Inactive' : ''}`,
      })),
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Edit ${employee?.name || 'Employee'}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Select
          id="role"
          label="Role"
          value={role}
          onChange={(val) => setRole(val as UserRole)}
          disabled={isEditingSelf}
          options={[
            { value: 'EMPLOYEE', label: 'Employee' },
            { value: 'MANAGER', label: 'Manager' },
            { value: 'HR', label: 'HR' },
          ]}
          required
        />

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
          disabled={isEditingSelf}
          options={[
            { value: 'true', label: 'Active' },
            { value: 'false', label: 'Deactivated' },
          ]}
          required
        />

        {isEditingSelf && (
          <p className="text-xs text-slate-500">
            Role and account status cannot be changed for your own currently signed-in HR account.
          </p>
        )}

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
