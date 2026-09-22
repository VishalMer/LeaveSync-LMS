import { useState, useEffect } from 'react';
import { Check, X, Edit2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { employeeService } from '../services/employeeService';
import type { User, TableColumn } from '../types';
import { PageHeader } from '../components/common/PageHeader';
import { DataTable } from '../components/tables/DataTable';
import { Button } from '../components/common/Button';
import { RoleBadge } from '../components/common/StatusBadge';
import { EditEmployeeModal } from '../components/forms/EditEmployeeModal';

import { LoadingSpinner } from '../components/common/LoadingSpinner';

export function Directory() {
  const { user: currentUser } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [employees, setEmployees] = useState<User[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<User | null>(null);

  const fetchEmployees = async () => {
    try {
      setIsLoading(true);
      const res = await employeeService.getEmployees();
      setEmployees(res.data);
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch employees');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const columns: TableColumn<User>[] = [
    {
      id: 'name',
      header: 'Name',
      render: (row) => row.name
    },
    {
      id: 'email',
      header: 'Email',
      render: (row) => row.email
    },
    {
      id: 'role',
      header: 'Role',
      render: (row) => <RoleBadge role={row.role} />
    },
    {
      id: 'manager',
      header: 'Manager',
      render: (row) => {
        if (!row.managerId) return <span className="text-slate-400">None</span>;
        const manager = (row.managerId as any)?.name || 'Unknown';
        return manager;
      }
    },
    {
      id: 'status',
      header: 'Status',
      render: (row) => (
        <span className={`inline-flex items-center gap-1 text-xs font-medium ${row.isActive !== false ? 'text-green-600' : 'text-red-600'}`}>
          {row.isActive !== false ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
          {row.isActive !== false ? 'Active' : 'Deactivated'}
        </span>
      )
    }
  ];

  if (currentUser?.role === 'HR') {
    columns.push({
      id: 'actions',
      header: 'Actions',
      render: (row) => (
        <Button 
          variant="secondary" 
          size="sm" 
          onClick={() => setSelectedEmployee(row)}
          leftIcon={<Edit2 className="w-3 h-3" />}
        >
          Edit
        </Button>
      )
    });
  }

  if (isLoading) {
    return <LoadingSpinner label="Loading employee directory..." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Employee Directory" 
        description="View all employees and organizational structure." 
      />

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <DataTable
          columns={columns}
          data={employees}
          getRowId={(row) => row._id}
          emptyTitle="No employees found"
          emptyDescription="Your organization has no registered employees yet."
        />
      </div>

      <EditEmployeeModal
        isOpen={!!selectedEmployee}
        onClose={() => setSelectedEmployee(null)}
        onSuccess={fetchEmployees}
        employee={selectedEmployee}
        allEmployees={employees}
      />
    </div>
  );
}
