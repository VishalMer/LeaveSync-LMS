import { useEffect, useState } from 'react';
import { Button } from '../common/Button';
import { Textarea } from '../forms/Textarea';
import { Modal } from './Modal';

export interface ReviewLeaveModalProps {
  isOpen: boolean;
  action: 'Approve' | 'Reject';
  employeeName: string;
  leaveSummary?: string;
  isLoading?: boolean;
  onConfirm: (comment: string) => void;
  onClose: () => void;
}

export function ReviewLeaveModal({
  isOpen,
  action,
  employeeName,
  leaveSummary,
  isLoading = false,
  onConfirm,
  onClose,
}: ReviewLeaveModalProps) {
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setComment('');
      setError('');
    }
  }, [isOpen, action]);

  const isReject = action === 'Reject';

  const handleSubmit = (event?: React.FormEvent) => {
    event?.preventDefault();
    const trimmed = comment.trim();
    if (isReject && !trimmed) {
      setError('Please provide a reason for rejecting this leave request.');
      return;
    }
    if (trimmed.length > 500) {
      setError('Comment must be 500 characters or fewer.');
      return;
    }
    onConfirm(trimmed);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${action} Leave Request`}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            variant={isReject ? 'danger' : 'primary'}
            onClick={() => handleSubmit()}
            isLoading={isLoading}
          >
            {action}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-sm text-slate-600">
          {action} leave request from{' '}
          <span className="font-semibold text-slate-900">{employeeName}</span>
          {leaveSummary ? (
            <>
              {' '}
              <span className="text-slate-500">({leaveSummary})</span>
            </>
          ) : null}
          ?
        </p>

        <Textarea
          id="review-comment"
          label={isReject ? 'Rejection Reason' : 'Approval Comment (Optional)'}
          placeholder={
            isReject
              ? 'Explain why this request is being rejected...'
              : 'Add an optional note for the employee...'
          }
          rows={3}
          maxLength={500}
          required={isReject}
          value={comment}
          onChange={(event) => {
            setComment(event.target.value);
            if (error) setError('');
          }}
          error={error}
          hint={`${comment.length}/500 characters`}
        />
      </form>
    </Modal>
  );
}
