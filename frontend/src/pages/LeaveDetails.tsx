import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock,
  FileText,
  MessageSquare,
  Palmtree,
  ShieldCheck,
  Trash2,
  User as UserIcon,
  UserCheck,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { leaveService } from '../services/leaveService';
import type { LeaveRequestDetailResponse, LeaveStatus, PopulatedUserSummary } from '../types';
import { cn, formatDate, formatLeaveType, getInitials } from '../utils/format';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { RoleBadge, StatusBadge } from '../components/common/StatusBadge';
import { ConfirmModal } from '../components/modals/ConfirmModal';
import { ReviewLeaveModal } from '../components/modals/ReviewLeaveModal';

function formatLongDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatDateTime(dateString: string): string {
  return new Date(dateString).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getLeaveBadgeVariant(type: string) {
  switch (type) {
    case 'CASUAL':
      return 'indigo' as const;
    case 'SICK':
      return 'red' as const;
    case 'EARNED':
      return 'amber' as const;
    default:
      return 'neutral' as const;
  }
}

export function LeaveDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [detail, setDetail] = useState<LeaveRequestDetailResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [actionModal, setActionModal] = useState<'Approve' | 'Reject' | 'Cancel' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchDetails = async () => {
    if (!id) return;
    try {
      setIsLoading(true);
      setErrorMessage(null);
      const response = await leaveService.getLeaveById(id);
      setDetail(response);
    } catch (error: any) {
      const msg = error.message || 'Failed to load leave request details';
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchDetails();
  }, [id]);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/my-leaves');
    }
  };

  const handleCancelLeave = async () => {
    if (!detail) return;
    try {
      setIsSubmitting(true);
      const res = await leaveService.cancelLeave(detail.data._id);
      toast.success(res.message || 'Leave request cancelled successfully');
      setActionModal(null);
      handleBack();
    } catch (error: any) {
      toast.error(error.message || 'Failed to cancel leave request');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReviewDecision = async (reviewComment: string) => {
    if (!detail || (actionModal !== 'Approve' && actionModal !== 'Reject')) return;
    try {
      setIsSubmitting(true);
      const nextStatus: LeaveStatus = actionModal === 'Approve' ? 'APPROVED' : 'REJECTED';
      await leaveService.updateLeaveStatus(detail.data._id, nextStatus, reviewComment);
      toast.success(`Leave request ${actionModal.toLowerCase()}d successfully`);
      setActionModal(null);
      await fetchDetails();
    } catch (error: any) {
      toast.error(error.message || 'Action failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <LoadingSpinner label="Loading leave details..." />
      </div>
    );
  }

  if (errorMessage || !detail) {
    return (
      <div className="space-y-4">
        <Button variant="outline" size="sm" onClick={handleBack} leftIcon={<ArrowLeft className="h-4 w-4" />}>
          Back
        </Button>
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
          <h2 className="text-base font-semibold text-red-900">Unable to load leave request</h2>
          <p className="mt-1 text-sm text-red-700">{errorMessage || 'Leave request not found.'}</p>
        </div>
      </div>
    );
  }

  const { data: leave, meta } = detail;
  const applicant: PopulatedUserSummary | null =
    typeof leave.userId === 'object' && leave.userId !== null ? leave.userId : null;
  const manager: PopulatedUserSummary | null =
    typeof leave.managerId === 'object' && leave.managerId !== null ? leave.managerId : null;
  const reviewer: PopulatedUserSummary | null =
    typeof leave.reviewedBy === 'object' && leave.reviewedBy !== null ? leave.reviewedBy : null;

  const isOwner = Boolean(user && applicant && applicant._id === user._id);
  const isAssignedManager = Boolean(user?.role === 'MANAGER' && manager && manager._id === user._id);
  const canReview = leave.status === 'PENDING' && (user?.role === 'HR' || isAssignedManager);
  const canCancel = leave.status === 'PENDING' && isOwner;

  const balanceUsedPercent =
    meta.balance && meta.balance.totalAllowance > 0
      ? Math.min((meta.balance.used / meta.balance.totalAllowance) * 100, 100)
      : 0;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={handleBack}
          leftIcon={<ArrowLeft className="h-4 w-4" />}
        >
          Back
        </Button>

        {(canReview || canCancel) && (
          <div className="flex flex-wrap items-center gap-2">
            {canReview && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-green-200 text-green-700 hover:bg-green-50"
                  leftIcon={<Check className="h-4 w-4" />}
                  onClick={() => setActionModal('Approve')}
                >
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-red-200 text-red-700 hover:bg-red-50"
                  leftIcon={<X className="h-4 w-4" />}
                  onClick={() => setActionModal('Reject')}
                >
                  Reject
                </Button>
              </>
            )}
            {canCancel && (
              <Button
                size="sm"
                variant="danger"
                leftIcon={<Trash2 className="h-4 w-4" />}
                onClick={() => setActionModal('Cancel')}
              >
                Cancel Request
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Hero summary card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={getLeaveBadgeVariant(leave.leaveType)} className="px-2.5 py-1 text-xs">
                {formatLeaveType(leave.leaveType)} Leave
              </Badge>
              <StatusBadge status={leave.status} />
            </div>
            <h1 className="text-xl font-semibold text-slate-900">
              {applicant ? `${applicant.name}'s Leave Request` : 'Leave Request Details'}
            </h1>
            <p className="text-sm text-slate-500">
              Submitted on {formatDateTime(leave.appliedAt)} · Request ID{' '}
              <span className="font-mono text-xs text-slate-600">{leave._id}</span>
            </p>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 px-5 py-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Working Days</p>
              <p className="text-2xl font-bold text-slate-900">
                {meta.workingDays} {meta.workingDays === 1 ? 'day' : 'days'}
              </p>
            </div>
            {meta.calendarDays !== meta.workingDays && (
              <div className="border-l border-slate-200 pl-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Total Span</p>
                <p className="text-sm font-semibold text-slate-700">
                  {meta.calendarDays} {meta.calendarDays === 1 ? 'calendar day' : 'calendar days'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left main column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Schedule Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-semibold text-slate-900">Schedule & Duration</h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Start Date</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {formatLongDate(leave.startDate)}
                </p>
              </div>
              <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">End Date</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {formatLongDate(leave.endDate)}
                </p>
              </div>
            </div>

            {meta.holidaysInRange.length > 0 && (
              <div className="mt-4 rounded-lg border border-indigo-100 bg-indigo-50/60 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-indigo-800">
                  <Palmtree className="h-4 w-4" />
                  Company Holidays Excluded in This Range
                </div>
                <ul className="mt-2 space-y-1">
                  {meta.holidaysInRange.map((holiday) => (
                    <li key={holiday._id} className="flex items-center justify-between text-sm text-indigo-900">
                      <span>{holiday.name}</span>
                      <span className="text-xs text-indigo-700">{formatDate(holiday.date)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Reason Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <FileText className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-semibold text-slate-900">Reason for Leave</h2>
            </div>
            <p className="whitespace-pre-line text-sm leading-6 text-slate-700">{leave.reason}</p>
          </div>

          {/* Status Timeline */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-semibold text-slate-900">Request Timeline</h2>
            </div>

            <ol className="space-y-4 border-l-2 border-slate-200 pl-4">
              <li className="relative">
                <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-indigo-600 ring-4 ring-white" />
                <p className="text-sm font-medium text-slate-900">Request Submitted</p>
                <p className="text-xs text-slate-500">{formatDateTime(leave.appliedAt)}</p>
              </li>

              <li className="relative">
                <span
                  className={cn(
                    'absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full ring-4 ring-white',
                    leave.status === 'APPROVED'
                      ? 'bg-green-600'
                      : leave.status === 'REJECTED'
                        ? 'bg-red-600'
                        : 'bg-amber-500',
                  )}
                />
                <p className="text-sm font-medium text-slate-900">
                  {leave.status === 'PENDING'
                    ? manager
                      ? `Pending review by ${manager.name}`
                      : 'Pending HR review'
                    : leave.status === 'APPROVED'
                      ? reviewer
                        ? `Approved by ${reviewer.name}`
                        : 'Leave Approved'
                      : reviewer
                        ? `Rejected by ${reviewer.name}`
                        : 'Leave Rejected'}
                </p>
                <p className="text-xs text-slate-500">
                  {leave.status === 'PENDING'
                    ? 'Awaiting decision from approver'
                    : leave.reviewedAt || leave.updatedAt
                      ? `Reviewed on ${formatDateTime(leave.reviewedAt || leave.updatedAt!)}`
                      : 'Decision recorded'}
                </p>
                {leave.reviewComment && (
                  <div
                    className={cn(
                      'mt-2.5 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm',
                      leave.status === 'REJECTED'
                        ? 'border-red-200 bg-red-50/70 text-red-900'
                        : 'border-green-200 bg-green-50/70 text-green-900',
                    )}
                  >
                    <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 opacity-75" />
                    <p className="whitespace-pre-line leading-5">{leave.reviewComment}</p>
                  </div>
                )}
              </li>
            </ol>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="space-y-6">
          {/* Applicant Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <UserIcon className="h-4 w-4 text-slate-500" />
              <h2 className="text-sm font-semibold text-slate-900">Applicant</h2>
            </div>
            {applicant ? (
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                  {getInitials(applicant.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{applicant.name}</p>
                  <p className="truncate text-xs text-slate-500">{applicant.email}</p>
                  {applicant.role && (
                    <div className="mt-1.5">
                      <RoleBadge role={applicant.role} />
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">Employee details unavailable</p>
            )}
          </div>

          {/* Approver Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-slate-500" />
              <h2 className="text-sm font-semibold text-slate-900">Assigned Approver</h2>
            </div>
            {manager ? (
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                  {getInitials(manager.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{manager.name}</p>
                  <p className="truncate text-xs text-slate-500">{manager.email}</p>
                  {manager.role && (
                    <div className="mt-1.5">
                      <RoleBadge role={manager.role} />
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">No manager assigned (HR handles approval)</p>
            )}
          </div>

          {/* Reviewed By Card */}
          {leave.status !== 'PENDING' && reviewer && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-slate-500" />
                <h2 className="text-sm font-semibold text-slate-900">Reviewed By</h2>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                  {getInitials(reviewer.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{reviewer.name}</p>
                  <p className="truncate text-xs text-slate-500">{reviewer.email}</p>
                  {reviewer.role && (
                    <div className="mt-1.5">
                      <RoleBadge role={reviewer.role} />
                    </div>
                  )}
                </div>
              </div>
              {leave.reviewedAt && (
                <p className="mt-3 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                  Decision recorded on {formatDateTime(leave.reviewedAt)}
                </p>
              )}
            </div>
          )}

          {/* Balance Card */}
          {meta.balance && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="mb-3 text-sm font-semibold text-slate-900">
                {formatLeaveType(meta.balance.leaveType)} Balance
              </h2>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold text-slate-900">{meta.balance.available}</span>
                <span className="text-xs text-slate-500">
                  of {meta.balance.totalAllowance} days remaining
                </span>
              </div>
              <div className="mt-3 h-2 w-full rounded-full bg-slate-100">
                <div
                  className="h-2 rounded-full bg-indigo-600 transition-all"
                  style={{ width: `${balanceUsedPercent}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-500">{meta.balance.used} days used so far</p>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={actionModal === 'Cancel'}
        title="Cancel Leave Request"
        message="Are you sure you want to cancel this leave request? This action cannot be undone."
        confirmLabel="Cancel Leave"
        cancelLabel="Keep Request"
        variant="danger"
        isLoading={isSubmitting}
        onConfirm={() => {
          void handleCancelLeave();
        }}
        onClose={() => setActionModal(null)}
      />

      <ReviewLeaveModal
        isOpen={actionModal === 'Approve' || actionModal === 'Reject'}
        action={actionModal === 'Reject' ? 'Reject' : 'Approve'}
        employeeName={applicant?.name ?? 'this employee'}
        leaveSummary={`${formatLeaveType(leave.leaveType)} · ${formatDate(leave.startDate)} – ${formatDate(leave.endDate)}`}
        isLoading={isSubmitting}
        onConfirm={(comment) => {
          void handleReviewDecision(comment);
        }}
        onClose={() => setActionModal(null)}
      />
    </div>
  );
}
