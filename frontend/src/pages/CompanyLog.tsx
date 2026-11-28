import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Users, Check, X, Clock, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import { leaveService } from '../services/leaveService';
import { balanceService } from '../services/balanceService';
import type { LeaveRequest, LeaveBalance, TableColumn, LeaveType } from '../types';
import { getEmployeeName, formatDate, calculateDays, formatLeaveType } from '../utils/format';
import { PageHeader } from '../components/common/PageHeader';
import { StatCard } from '../components/common/StatCard';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { DataTable } from '../components/tables/DataTable';
import { StatusBadge } from '../components/common/StatusBadge';
import { Button } from '../components/common/Button';
import { Input } from '../components/forms/Input';
import { Select } from '../components/forms/Select';

export function CompanyLog() {
  const navigate = useNavigate();
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');

  // Balance form
  const [selectedUser, setSelectedUser] = useState('');
  const [selectedLeaveType, setSelectedLeaveType] = useState<LeaveType>('CASUAL');
  const [newAllowance, setNewAllowance] = useState('');
  const [isUpdatingBalance, setIsUpdatingBalance] = useState(false);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [leavesRes, balancesRes] = await Promise.all([
        leaveService.getAllCompanyLeaves(),
        balanceService.getAllBalances()
      ]);
      setLeaves(leavesRes.data);
      setBalances(balancesRes.data);
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch company data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateBalance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !selectedLeaveType || !newAllowance) {
      toast.error('Please fill all fields');
      return;
    }
    
    try {
      setIsUpdatingBalance(true);
      await balanceService.updateEmployeeBalance({
        userId: selectedUser,
        leaveType: selectedLeaveType,
        totalAllowance: parseInt(newAllowance, 10)
      });
      toast.success('Balance updated successfully');
      setNewAllowance('');
      fetchData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update balance');
    } finally {
      setIsUpdatingBalance(false);
    }
  };

  const filteredLeaves = useMemo(() => {
    return leaves.filter(leave => {
      const matchStatus = statusFilter === 'ALL' || leave.status === statusFilter;
      const matchType = typeFilter === 'ALL' || leave.leaveType === typeFilter;
      return matchStatus && matchType;
    });
  }, [leaves, statusFilter, typeFilter]);

  const uniqueEmployees = useMemo(() => {
    const employeesMap = new Map();
    balances.forEach(b => {
      if (typeof b.userId === 'object') {
        employeesMap.set(b.userId._id, b.userId.name);
      } else if (typeof b.userId === 'string') {
        // If we don't have the object, we might not have the name, fallback to ID
        if (!employeesMap.has(b.userId)) {
          employeesMap.set(b.userId, b.userId);
        }
      }
    });
    return Array.from(employeesMap.entries()).map(([id, name]) => ({ value: id, label: name }));
  }, [balances]);

  const leaveColumns: TableColumn<LeaveRequest>[] = [
    {
      id: 'employee',
      header: 'Employee',
      render: (row) => <span className="font-medium text-slate-900">{getEmployeeName(row.userId)}</span>,
    },
    {
      id: 'type',
      header: 'Leave Type',
      render: (row) => formatLeaveType(row.leaveType),
    },
    {
      id: 'start',
      header: 'Start Date',
      render: (row) => formatDate(row.startDate),
    },
    {
      id: 'end',
      header: 'End Date',
      render: (row) => formatDate(row.endDate),
    },
    {
      id: 'days',
      header: 'Days',
      render: (row) => calculateDays(row.startDate, row.endDate),
    },
    {
      id: 'status',
      header: 'Status',
      render: (row) => (
        <div className="inline-flex items-center gap-1.5">
          <StatusBadge status={row.status} />
          {row.reviewComment && (
            <span title={row.reviewComment} className="text-slate-400">
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          )}
        </div>
      ),
    },
    {
      id: 'reviewedBy',
      header: 'Reviewed By',
      render: (row) => {
        if (!row.reviewedBy || typeof row.reviewedBy !== 'object') {
          return <span className="text-slate-400">—</span>;
        }
        return <span className="text-slate-700">{row.reviewedBy.name}</span>;
      },
    },
    {
      id: 'appliedOn',
      header: 'Applied On',
      render: (row) => formatDate(row.appliedAt),
    },
  ];

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <LoadingSpinner label="Loading company log..." />
      </div>
    );
  }

  const totalLeaves = leaves.length;
  const approvedLeaves = leaves.filter(l => l.status === 'APPROVED').length;
  const rejectedLeaves = leaves.filter(l => l.status === 'REJECTED').length;
  const pendingLeaves = leaves.filter(l => l.status === 'PENDING').length;

  return (
    <div className="space-y-8">
      <PageHeader 
        title="Company Log" 
        description="HR overview of company-wide leave requests and balances"
      />
      
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Requests" value={totalLeaves.toString()} icon={Building2} tone="indigo" />
        <StatCard label="Approved" value={approvedLeaves.toString()} icon={Check} tone="green" />
        <StatCard label="Rejected" value={rejectedLeaves.toString()} icon={X} tone="slate" />
        <StatCard label="Pending" value={pendingLeaves.toString()} icon={Clock} tone="amber" />
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-medium text-slate-900">Company Leaves</h3>
        <div className="flex flex-col sm:flex-row gap-4 mb-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="w-full sm:w-48">
            <Select 
              id="status-filter"
              label="Status Filter"
              options={[
                { value: 'ALL', label: 'All Statuses' },
                { value: 'PENDING', label: 'Pending' },
                { value: 'APPROVED', label: 'Approved' },
                { value: 'REJECTED', label: 'Rejected' }
              ]}
              value={statusFilter}
              onChange={setStatusFilter}
            />
          </div>
          <div className="w-full sm:w-48">
            <Select 
              id="type-filter"
              label="Leave Type Filter"
              options={[
                { value: 'ALL', label: 'All Types' },
                { value: 'CASUAL', label: 'Casual' },
                { value: 'SICK', label: 'Sick' },
                { value: 'EARNED', label: 'Earned' }
              ]}
              value={typeFilter}
              onChange={setTypeFilter}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <DataTable
            columns={leaveColumns}
            data={filteredLeaves}
            getRowId={(row) => row._id}
            onRowClick={(row) => navigate(`/leaves/${row._id}`)}
            emptyTitle="No leaves found"
            emptyDescription="Adjust your filters or wait for new requests."
          />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm p-6">
        <div className="mb-6">
          <h3 className="text-lg font-medium text-slate-900 flex items-center">
            <Users className="h-5 w-5 mr-2 text-indigo-500" />
            Employee Balance Management
          </h3>
          <p className="text-sm text-slate-500">Update leave allowances for employees</p>
        </div>
        
        <form onSubmit={handleUpdateBalance} className="grid gap-6 sm:grid-cols-4 items-end">
          <div className="sm:col-span-1">
            <Select
              id="user-select"
              label="Employee"
              options={[{ value: '', label: 'Select Employee' }, ...uniqueEmployees]}
              value={selectedUser}
              onChange={setSelectedUser}
              required
            />
          </div>
          <div className="sm:col-span-1">
            <Select
              id="leave-type"
              label="Leave Type"
              options={[
                { value: 'CASUAL', label: 'Casual' },
                { value: 'SICK', label: 'Sick' },
                { value: 'EARNED', label: 'Earned' }
              ]}
              value={selectedLeaveType}
              onChange={(val) => setSelectedLeaveType(val as LeaveType)}
              required
            />
          </div>
          <div className="sm:col-span-1">
            <Input
              id="allowance"
              label="Total Allowance"
              type="number"
              min="0"
              value={newAllowance}
              onChange={(e) => setNewAllowance(e.target.value)}
              required
            />
          </div>
          <div className="sm:col-span-1">
            <Button type="submit" isLoading={isUpdatingBalance} fullWidth>
              Update Balance
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
