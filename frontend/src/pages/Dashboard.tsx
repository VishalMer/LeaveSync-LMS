import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, Clock, ClipboardList, Umbrella, Heart, Briefcase, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { balanceService } from '../services/balanceService';
import { leaveService } from '../services/leaveService';
import type { LeaveBalance, LeaveRequest, TableColumn } from '../types';
import { formatDate, calculateDays, formatLeaveType, cn } from '../utils/format';
import { PageHeader } from '../components/common/PageHeader';
import { StatCard } from '../components/common/StatCard';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { StatusBadge } from '../components/common/StatusBadge';
import { DataTable } from '../components/tables/DataTable';
import { Button } from '../components/common/Button';

export function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState<number>(0);

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [balancesRes, leavesRes] = await Promise.all([
        balanceService.getMyBalances(),
        leaveService.getMyLeaves(),
      ]);
      setBalances(balancesRes.data);
      setLeaves(leavesRes.data);

      if (user?.role === 'MANAGER' || user?.role === 'HR') {
        const approvalsRes = await leaveService.getApprovals();
        setPendingApprovals(approvalsRes.data.filter(l => l.status === 'PENDING').length);
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner label="Loading dashboard..." />;
  }

  const totalAvailable = balances.reduce((sum, b) => sum + b.available, 0);
  const pendingRequests = leaves.filter(l => l.status === 'PENDING').length;
  const approvedThisYear = leaves.filter(l => l.status === 'APPROVED').length;

  const getLeaveIcon = (type: string) => {
    switch (type) {
      case 'CASUAL': return <Umbrella className="w-6 h-6 text-indigo-500" />;
      case 'SICK': return <Heart className="w-6 h-6 text-rose-500" />;
      case 'EARNED': return <Briefcase className="w-6 h-6 text-amber-500" />;
      default: return <CalendarDays className="w-6 h-6 text-slate-500" />;
    }
  };

  const getProgressColor = (type: string) => {
    switch (type) {
      case 'CASUAL': return 'bg-indigo-500';
      case 'SICK': return 'bg-rose-500';
      case 'EARNED': return 'bg-amber-500';
      default: return 'bg-slate-500';
    }
  };

  const columns: TableColumn<LeaveRequest>[] = [
    {
      id: 'leaveType',
      header: 'Leave Type',
      render: (row) => formatLeaveType(row.leaveType)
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
      render: (row) => <StatusBadge status={row.status} />
    },
    {
      id: 'appliedAt',
      header: 'Applied On',
      render: (row) => formatDate(row.appliedAt)
    }
  ];

  const recentLeaves = leaves.slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Dashboard" 
        description={`Welcome back, ${user?.name.split(' ')[0] || 'User'}`} 
      />

      {(user?.role === 'MANAGER' || user?.role === 'HR') && pendingApprovals > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Clock className="w-5 h-5 text-amber-600" />
            <p className="text-amber-800 font-medium">You have {pendingApprovals} pending approvals</p>
          </div>
          <Button variant="primary" size="sm" onClick={() => navigate('/approvals')} rightIcon={<ArrowRight className="w-4 h-4" />}>
            View Approvals
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          label="Total Available"
          value={totalAvailable.toString()}
          icon={CalendarDays}
          tone="indigo"
        />
        <StatCard
          label="Pending Requests"
          value={pendingRequests.toString()}
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="Approved This Year"
          value={approvedThisYear.toString()}
          icon={ClipboardList}
          tone="green"
        />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Leave Balances</h2>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {balances.map((balance) => {
            const usedPercent = balance.totalAllowance > 0 
              ? (balance.used / balance.totalAllowance) * 100 
              : 0;
              
            return (
              <div key={balance._id} className="bg-gray-50 rounded-lg p-5 border border-gray-100">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">{formatLeaveType(balance.leaveType)}</h3>
                    <p className="text-2xl font-bold text-gray-900">
                      {balance.available} <span className="text-sm font-normal text-gray-500">/ {balance.totalAllowance}</span>
                    </p>
                  </div>
                  {getLeaveIcon(balance.leaveType)}
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
                  <div 
                    className={cn("h-2 rounded-full", getProgressColor(balance.leaveType))} 
                    style={{ width: `${Math.min(usedPercent, 100)}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-2">{balance.used} days used</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-900">Recent Requests</h2>
          <Button variant="secondary" size="sm" onClick={() => navigate('/my-leaves')}>
            View All
          </Button>
        </div>
        <div className="p-0">
          <DataTable
            columns={columns}
            data={recentLeaves}
            getRowId={(row) => row._id}
            onRowClick={(row) => navigate(`/leaves/${row._id}`)}
            emptyTitle="No recent requests"
            emptyDescription="You haven't applied for any leaves recently."
          />
        </div>
      </div>
    </div>
  );
}
