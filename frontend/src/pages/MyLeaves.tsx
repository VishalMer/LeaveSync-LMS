import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Umbrella, Heart, Briefcase, Trash2, Plus, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import { balanceService } from '../services/balanceService';
import { leaveService } from '../services/leaveService';
import type { LeaveBalance, LeaveRequest, TableColumn } from '../types';
import { formatDate, calculateDays, formatLeaveType } from '../utils/format';
import { PageHeader } from '../components/common/PageHeader';
import { StatCard } from '../components/common/StatCard';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { StatusBadge } from '../components/common/StatusBadge';
import { Badge } from '../components/common/Badge';
import { DataTable } from '../components/tables/DataTable';
import { ConfirmModal } from '../components/modals/ConfirmModal';
import { Button } from '../components/common/Button';
import { ApplyLeaveModal } from '../components/forms/ApplyLeaveModal';

export function MyLeaves() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [cancelLeaveId, setCancelLeaveId] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [balancesRes, leavesRes] = await Promise.all([
        balanceService.getMyBalances(),
        leaveService.getMyLeaves(),
      ]);
      setBalances(balancesRes.data);
      setLeaves(leavesRes.data);
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch leaves data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelLeave = async () => {
    if (!cancelLeaveId) return;
    
    setIsCancelling(true);
    try {
      const res = await leaveService.cancelLeave(cancelLeaveId);
      toast.success(res.message || 'Leave cancelled successfully');
      setCancelLeaveId(null);
      await fetchData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to cancel leave');
    } finally {
      setIsCancelling(false);
    }
  };

  const getLeaveBadgeVariant = (type: string) => {
    switch (type) {
      case 'CASUAL': return 'indigo' as const;
      case 'SICK': return 'red' as const;
      case 'EARNED': return 'amber' as const;
      default: return 'neutral' as const;
    }
  };

  const columns: TableColumn<LeaveRequest>[] = [
    {
      id: 'leaveType',
      header: 'Leave Type',
      render: (row) => (
        <Badge variant={getLeaveBadgeVariant(row.leaveType)}>
          {formatLeaveType(row.leaveType)}
        </Badge>
      )
    },
    {
      id: 'startDate',
      header: 'Start Date',
      render: (row) => formatDate(row.startDate)
    },
    {
      id: 'endDate',
      header: 'End Date',
      render: (row) => formatDate(row.endDate)
    },
    {
      id: 'days',
      header: 'Days',
      render: (row) => calculateDays(row.startDate, row.endDate)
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
      )
    },
    {
      id: 'reason',
      header: 'Reason',
      render: (row) => (
        <div className="max-w-[200px] truncate" title={row.reason}>
          {row.reason}
        </div>
      )
    },
    {
      id: 'actions',
      header: 'Actions',
      render: (row) => row.status === 'PENDING' ? (
        <Button 
          variant="danger" 
          size="sm" 
          onClick={(e) => {
            e.stopPropagation();
            setCancelLeaveId(row._id);
          }}
          title="Cancel Leave"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      ) : null
    }
  ];

  if (isLoading && !leaves.length && !balances.length) {
    return <LoadingSpinner label="Loading your leaves..." />;
  }

  const getLeaveIcon = (type: string) => {
    switch (type) {
      case 'CASUAL': return Umbrella;
      case 'SICK': return Heart;
      case 'EARNED': return Briefcase;
      default: return Umbrella;
    }
  };

  const getLeaveTone = (type: string) => {
    switch (type) {
      case 'CASUAL': return 'indigo' as const;
      case 'SICK': return 'slate' as const;
      case 'EARNED': return 'green' as const;
      default: return 'slate' as const;
    }
  };

  const headerActions = (
    <Button 
      variant="primary" 
      onClick={() => setIsApplyModalOpen(true)}
      leftIcon={<Plus className="w-4 h-4" />}
    >
      Apply for Leave
    </Button>
  );

  return (
    <div className="space-y-6">
      <PageHeader 
        title="My Leaves" 
        description="Manage your leave requests and view balances"
        actions={headerActions}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {balances.map(balance => (
          <StatCard
            key={balance._id}
            label={`${formatLeaveType(balance.leaveType)} Balance`}
            value={`${balance.available} / ${balance.totalAllowance}`}
            icon={getLeaveIcon(balance.leaveType)}
            tone={getLeaveTone(balance.leaveType)}
          />
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Leave History</h2>
        </div>
        <div className="p-0">
          <DataTable
            columns={columns}
            data={leaves}
            getRowId={(row) => row._id}
            onRowClick={(row) => navigate(`/leaves/${row._id}`)}
            emptyTitle="No leaves found"
            emptyDescription="You haven't applied for any leaves yet."
          />
        </div>
      </div>

      <ApplyLeaveModal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        onSuccess={fetchData}
        balances={balances}
      />

      <ConfirmModal
        isOpen={!!cancelLeaveId}
        title="Cancel Leave Request"
        message="Are you sure you want to cancel this leave request? This action cannot be undone."
        confirmLabel="Cancel Leave"
        cancelLabel="Keep Request"
        variant="danger"
        isLoading={isCancelling}
        onConfirm={handleCancelLeave}
        onClose={() => setCancelLeaveId(null)}
      />
    </div>
  );
}
