import { useState, useEffect, useMemo } from 'react';
import { Check, Edit2, Plus, RotateCcw, Search, Shield, UserCheck, Users, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { employeeService } from '../services/employeeService';
import type { User, TableColumn } from '../types';
import { PageHeader } from '../components/common/PageHeader';
import { StatCard } from '../components/common/StatCard';
import { DataTable } from '../components/tables/DataTable';
import { Button } from '../components/common/Button';
import { RoleBadge } from '../components/common/StatusBadge';
import { Input } from '../components/forms/Input';
import { Select } from '../components/forms/Select';
import { AddEmployeeModal } from '../components/forms/AddEmployeeModal';
import { EditEmployeeModal } from '../components/forms/EditEmployeeModal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

export function Directory() {
  const { user: currentUser } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [employees, setEmployees] = useState<User[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<User | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Search & filters
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [managerFilter, setManagerFilter] = useState('ALL');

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
    void fetchEmployees();
  }, []);

  const managerFilterOptions = useMemo(() => {
    const managers = employees.filter((emp) => emp.role === 'MANAGER' || emp.role === 'HR');
    return [
      { value: 'ALL', label: 'All Managers' },
      { value: 'NONE', label: 'No Manager' },
      ...managers.map((m) => ({ value: m._id, label: m.name })),
    ];
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return employees.filter((emp) => {
      if (query) {
        const matchesName = emp.name.toLowerCase().includes(query);
        const matchesEmail = emp.email.toLowerCase().includes(query);
        if (!matchesName && !matchesEmail) return false;
      }

      if (roleFilter !== 'ALL' && emp.role !== roleFilter) {
        return false;
      }

      if (statusFilter === 'ACTIVE' && emp.isActive === false) {
        return false;
      }
      if (statusFilter === 'INACTIVE' && emp.isActive !== false) {
        return false;
      }

      const empManagerId =
        emp.managerId && typeof emp.managerId === 'object'
          ? emp.managerId._id
          : emp.managerId || '';

      if (managerFilter === 'NONE' && empManagerId) {
        return false;
      }
      if (managerFilter !== 'ALL' && managerFilter !== 'NONE' && empManagerId !== managerFilter) {
        return false;
      }

      return true;
    });
  }, [employees, searchQuery, roleFilter, statusFilter, managerFilter]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    roleFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    managerFilter !== 'ALL';

  const clearFilters = () => {
    setSearchQuery('');
    setRoleFilter('ALL');
    setStatusFilter('ALL');
    setManagerFilter('ALL');
  };

  const columns: TableColumn<User>[] = [
    {
      id: 'name',
      header: 'Name',
      render: (row) => <span className="font-medium text-slate-900">{row.name}</span>,
    },
    {
      id: 'email',
      header: 'Email',
      render: (row) => row.email,
    },
    {
      id: 'role',
      header: 'Role',
      render: (row) => <RoleBadge role={row.role} />,
    },
    {
      id: 'manager',
      header: 'Manager',
      render: (row) => {
        if (!row.managerId) return <span className="text-slate-400">None</span>;
        return typeof row.managerId === 'object' ? row.managerId.name : 'Unknown';
      },
    },
    {
      id: 'status',
      header: 'Status',
      render: (row) => (
        <span
          className={`inline-flex items-center gap-1 text-xs font-medium ${
            row.isActive !== false ? 'text-green-600' : 'text-red-600'
          }`}
        >
          {row.isActive !== false ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
          {row.isActive !== false ? 'Active' : 'Deactivated'}
        </span>
      ),
    },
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
          leftIcon={<Edit2 className="h-3 w-3" />}
        >
          Edit
        </Button>
      ),
    });
  }

  if (isLoading) {
    return <LoadingSpinner label="Loading employee directory..." />;
  }

  const activeCount = employees.filter((e) => e.isActive !== false).length;
  const leadershipCount = employees.filter((e) => e.role === 'MANAGER' || e.role === 'HR').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employee Directory"
        description="View all employees, roles, and organizational reporting structure."
        actions={
          currentUser?.role === 'HR' ? (
            <Button
              variant="primary"
              onClick={() => setIsAddModalOpen(true)}
              leftIcon={<Plus className="h-4 w-4" />}
            >
              Add Employee
            </Button>
          ) : undefined
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Employees" value={employees.length.toString()} icon={Users} tone="indigo" />
        <StatCard label="Active Accounts" value={activeCount.toString()} icon={UserCheck} tone="green" />
        <StatCard label="Managers & HR" value={leadershipCount.toString()} icon={Shield} tone="slate" />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Input
              id="directory-search"
              label="Search"
              placeholder="Search name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
            <Search
              className="pointer-events-none absolute left-3 top-[38px] h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
          </div>

          <Select
            id="directory-role-filter"
            label="Role"
            value={roleFilter}
            onChange={setRoleFilter}
            options={[
              { value: 'ALL', label: 'All Roles' },
              { value: 'EMPLOYEE', label: 'Employee' },
              { value: 'MANAGER', label: 'Manager' },
              { value: 'HR', label: 'HR' },
            ]}
          />

          <Select
            id="directory-status-filter"
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: 'ALL', label: 'All Statuses' },
              { value: 'ACTIVE', label: 'Active' },
              { value: 'INACTIVE', label: 'Deactivated' },
            ]}
          />

          <Select
            id="directory-manager-filter"
            label="Reporting Manager"
            value={managerFilter}
            onChange={setManagerFilter}
            options={managerFilterOptions}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span>
            Showing <span className="font-semibold text-slate-700">{filteredEmployees.length}</span> of{' '}
            <span className="font-semibold text-slate-700">{employees.length}</span> employees
          </span>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            >
              Clear Filters
            </Button>
          )}
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredEmployees}
        getRowId={(row) => row._id}
        emptyTitle={hasActiveFilters ? 'No matching employees' : 'No employees found'}
        emptyDescription={
          hasActiveFilters
            ? 'Try adjusting your search query or filters.'
            : 'Your organization has no registered employees yet.'
        }
      />

      <AddEmployeeModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={() => {
          void fetchEmployees();
        }}
        allEmployees={employees}
      />

      <EditEmployeeModal
        isOpen={!!selectedEmployee}
        onClose={() => setSelectedEmployee(null)}
        onSuccess={() => {
          void fetchEmployees();
        }}
        employee={selectedEmployee}
        allEmployees={employees}
      />
    </div>
  );
}
