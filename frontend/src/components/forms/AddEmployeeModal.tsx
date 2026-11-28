import { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { Modal } from '../modals/Modal';
import { Input } from './Input';
import { Select } from './Select';
import { Button } from '../common/Button';
import { employeeService } from '../../services/employeeService';
import type { User, UserRole } from '../../types';

interface AddEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  allEmployees: User[];
}

export function AddEmployeeModal({
  isOpen,
  onClose,
  onSuccess,
  allEmployees,
}: AddEmployeeModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<UserRole>('EMPLOYEE');
  const [managerId, setManagerId] = useState('');
  const [isActive, setIsActive] = useState('true');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setName('');
      setEmail('');
      setPassword('');
      setShowPassword(false);
      setRole('EMPLOYEE');
      setManagerId('');
      setIsActive('true');
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password.length < 6) {
      toast.error('Temporary password must be at least 6 characters');
      return;
    }

    try {
      setIsSubmitting(true);
      await employeeService.createEmployee({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        managerId: managerId || null,
        isActive: isActive === 'true',
      });
      toast.success('Employee onboarded with default leave balances');
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'Failed to add employee');
    } finally {
      setIsSubmitting(false);
    }
  };

  const managerOptions = [
    { value: '', label: 'No Manager' },
    ...allEmployees
      .filter((emp) => emp.isActive !== false && (emp.role === 'MANAGER' || emp.role === 'HR'))
      .map((emp) => ({ value: emp._id, label: `${emp.name} (${emp.role})` })),
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Employee">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="new-employee-name"
          label="Full Name"
          placeholder="e.g. Ananya Sharma"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <Input
          id="new-employee-email"
          type="email"
          label="Work Email"
          placeholder="ananya.sharma@leavesync.in"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <div className="relative">
          <Input
            id="new-employee-password"
            type={showPassword ? 'text' : 'password'}
            label="Temporary Password"
            placeholder="Minimum 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            hint="Default leave balances (Casual 12, Sick 6, Earned 15) will be created automatically."
            className="pr-10"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-2.5 top-[34px] rounded p-1 text-slate-400 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            id="new-employee-role"
            label="Role"
            value={role}
            onChange={(val) => setRole(val as UserRole)}
            options={[
              { value: 'EMPLOYEE', label: 'Employee' },
              { value: 'MANAGER', label: 'Manager' },
              { value: 'HR', label: 'HR' },
            ]}
            required
          />

          <Select
            id="new-employee-status"
            label="Account Status"
            value={isActive}
            onChange={setIsActive}
            options={[
              { value: 'true', label: 'Active' },
              { value: 'false', label: 'Deactivated' },
            ]}
            required
          />
        </div>

        <Select
          id="new-employee-manager"
          label="Reporting Manager"
          value={managerId}
          onChange={setManagerId}
          options={managerOptions}
        />

        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Create Employee
          </Button>
        </div>
      </form>
    </Modal>
  );
}
