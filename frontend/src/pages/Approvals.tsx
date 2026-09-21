import { useState, useEffect } from 'react';
import { Check, X, ClipboardCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { leaveService } from '../services/leaveService';
import type { LeaveRequest, TableColumn, LeaveStatus } from '../types';
import { getEmployeeName, formatDate, calculateDays, formatLeaveType } from '../utils/format';
import { PageHeader } from '../components/common/PageHeader';
import { StatCard } from '../components/common/StatCard';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Button } from '../components/common/Button';
import { DataTable } from '../components/tables/DataTable';
import { ConfirmModal } from '../components/modals/ConfirmModal';

export function Approvals() {
  const [approvals, setApprovals] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    type: 'Approve' | 'Reject';
    leave: LeaveRequest | null;
  }>({
    isOpen: false,
    type: 'Approve',
    leave: null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchApprovals = async () => {
    try {
      setIsLoading(true);
      const response = await leaveService.getApprovals();
      setApprovals(response.data);
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch approvals');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, []);

  const handleAction = async () => {
    if (!confirmModal.leave) return;
    try {
      setIsSubmitting(true);
      const status: LeaveStatus = confirmModal.type === 'Approve' ? 'APPROVED' : 'REJECTED';
      await leaveService.updateLeaveStatus(confirmModal.leave._id, status);
      toast.success(`Leave request ${confirmModal.type.toLowerCase()}d successfully`);
      setConfirmModal({ isOpen: false, type: 'Approve', leave: null });
      fetchApprovals();
    } catch (error: any) {
      toast.error(error.message || `Failed to ${confirmModal.type.toLowerCase()} request`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: TableColumn<LeaveRequest>[] = [
    {
      id: 'employee',
      header: 'Employee',
      render: (row) => (
        <div className="font-medium text-slate-900">
          {getEmployeeName(row.userId)}
        </div>
      ),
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
      id: 'reason',
      header: 'Reason',
      render: (row) => (
        <span className="truncate max-w-[200px] inline-block" title={row.reason}>
          {row.reason}
        </span>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="outline"
            className="text-green-600 border-green-200 hover:bg-green-50"
            onClick={() => setConfirmModal({ isOpen: true, type: 'Approve', leave: row })}
          >
            <Check className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-red-600 border-red-200 hover:bg-red-50"
            onClick={() => setConfirmModal({ isOpen: true, type: 'Reject', leave: row })}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <LoadingSpinner label="Loading approvals..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Approvals" 
        description="Review and manage team leave requests"
      />
      
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Pending Approvals"
          value={approvals.length.toString()}
          icon={ClipboardCheck}
          tone="amber"
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        {approvals.length === 0 ? (
          <EmptyState
            title="No pending approvals"
            description="All requests have been reviewed."
          />
        ) : (
          <DataTable
            columns={columns}
            data={approvals}
            getRowId={(row) => row._id}
          />
        )}
      </div>

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={`${confirmModal.type} Request`}
        message={`${confirmModal.type} this leave request from ${confirmModal.leave ? getEmployeeName(confirmModal.leave.userId) : 'this employee'}?`}
        confirmLabel={confirmModal.type}
        variant={confirmModal.type === 'Approve' ? 'primary' : 'danger'}
        isLoading={isSubmitting}
        onConfirm={handleAction}
        onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
      />
    </div>
  );
}
