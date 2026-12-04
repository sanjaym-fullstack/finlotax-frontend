'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader';
import Button from '@/components/ui/Button';
import Spinner from '@/components/ui/Spinner';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import PriorityBadge from '@/components/requests/PriorityBadge';
import StatusBadge from '@/components/requests/StatusBadge';
import { STATUSES } from '@/constants/serviceRequest.constants';
import { serviceRequestsService } from '@/services/serviceRequests.service';
import { useToast } from '@/hooks/useToast';
import { formatDate, formatDateTime, isOverdue } from '@/utils/format';

function DetailRow({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="mt-1 text-sm text-slate-800">{children}</dd>
    </div>
  );
}

function activityLabel(activity) {
  if (activity.action === 'CREATED') return 'Request created';
  if (activity.action === 'DELETED') return 'Request deleted';
  if (activity.action === 'STATUS_CHANGED') {
    if (activity.fromStatus && activity.toStatus) {
      return `Status changed from ${activity.fromStatus} to ${activity.toStatus}`;
    }
    return 'Status changed';
  }
  return 'Request details updated';
}

function ActivityTimeline({ activities }) {
  if (!activities.length) {
    return <p className="mt-3 text-sm text-slate-500">No activity recorded yet.</p>;
  }

  return (
    <ol className="mt-4 space-y-5 border-l border-slate-200 pl-5">
      {activities.map((activity) => (
        <li key={activity.id} className="relative">
          <span className="absolute -left-[26px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-brand-500" />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-slate-800">{activityLabel(activity)}</p>
            <span className="text-xs text-slate-400">
              {formatDateTime(activity.createdAt || activity.created_at)}
            </span>
          </div>
          {activity.comment && (
            <p className="mt-1 text-sm text-slate-600">{activity.comment}</p>
          )}
          {activity.performedBy && (
            <p className="mt-1 text-xs text-slate-400">by {activity.performedBy}</p>
          )}
        </li>
      ))}
    </ol>
  );
}

export default function RequestDetailPage() {
  const params = useParams();
  const router = useRouter();
  const toast = useToast();
  const id = params?.id;

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [statusTarget, setStatusTarget] = useState(null);
  const [statusComment, setStatusComment] = useState('');
  const [statusError, setStatusError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      setError('');
      setNotFound(false);
      try {
        const response = await serviceRequestsService.getById(id);
        setRequest(response?.data || null);
      } catch (err) {
        if (err.status === 404) {
          setNotFound(true);
        } else {
          setError(err.message || 'Failed to load request');
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [id]
  );

  useEffect(() => {
    if (id) load();
  }, [id, load]);

  const handleStatusSelect = (event) => {
    const status = event.target.value;
    if (!request || status === request.status) return;
    setStatusTarget(status);
    setStatusComment('');
    setStatusError('');
  };

  const closeStatusChange = () => {
    if (updating) return;
    setStatusTarget(null);
    setStatusComment('');
    setStatusError('');
  };

  const handleConfirmStatus = async () => {
    if (!statusTarget) return;
    if (statusComment.trim().length < 3) {
      setStatusError('Please add a comment (at least 3 characters).');
      return;
    }
    setUpdating(true);
    try {
      await serviceRequestsService.updateStatus(id, {
        status: statusTarget,
        comment: statusComment.trim(),
      });
      toast.success(`Status updated to ${statusTarget}`);
      setStatusTarget(null);
      setStatusComment('');
      setStatusError('');
      await load(true);
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const closeDelete = () => {
    if (deleting) return;
    setConfirmOpen(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await serviceRequestsService.remove(id);
      toast.success('Service request deleted');
      router.push('/requests');
    } catch (err) {
      toast.error(err.message || 'Failed to delete request');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-20">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <Spinner /> Loading request…
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-20 text-center">
        <p className="text-sm font-medium text-slate-700">Service request #{id} was not found.</p>
        <Link
          href="/requests"
          className="inline-flex h-10 items-center rounded-lg bg-brand-600 px-4 text-sm font-medium text-white transition hover:bg-brand-700"
        >
          Back to requests
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-rose-200 bg-rose-50 py-16 text-center">
        <p className="text-sm font-medium text-rose-700">{error}</p>
        <Button variant="secondary" size="sm" onClick={() => load()}>
          Try again
        </Button>
      </div>
    );
  }

  if (!request) return null;

  const overdue = isOverdue(request.dueDate, request.status);
  const activities = request.activities || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Request #${request.requestId ?? request.id}`}
        description={`${request.clientName} · ${request.companyName}`}
        actions={
          <>
            <Link
              href="/requests"
              className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              Back
            </Link>
            <Link
              href={`/requests/${id}/edit`}
              className="inline-flex h-10 items-center rounded-lg bg-brand-600 px-4 text-sm font-medium text-white transition hover:bg-brand-700"
            >
              Edit
            </Link>
            <Button variant="danger" onClick={() => setConfirmOpen(true)}>
              Delete
            </Button>
          </>
        }
      />

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={request.status} />
            <PriorityBadge priority={request.priority} />
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              {request.serviceType}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="status" className="text-xs font-medium text-slate-500">
              Update status
            </label>
            <select
              id="status"
              value={request.status}
              onChange={handleStatusSelect}
              disabled={updating}
              className="rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:opacity-60"
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <DetailRow label="Client Name">{request.clientName}</DetailRow>
          <DetailRow label="Email">
            <a href={`mailto:${request.email}`} className="text-brand-700 hover:underline">
              {request.email}
            </a>
          </DetailRow>
          <DetailRow label="Company Name">{request.companyName}</DetailRow>
          <DetailRow label="Service Type">{request.serviceType}</DetailRow>
          <DetailRow label="Priority">
            <PriorityBadge priority={request.priority} />
          </DetailRow>
          <DetailRow label="Status">
            <StatusBadge status={request.status} />
          </DetailRow>
          <DetailRow label="Due Date">
            <span className={overdue ? 'font-semibold text-rose-600' : undefined}>
              {formatDate(request.dueDate)}
            </span>
            {overdue && <span className="ml-2 text-xs font-medium text-rose-500">Overdue</span>}
          </DetailRow>
          <DetailRow label="Created">{formatDateTime(request.created_at || request.createdAt)}</DetailRow>
          <DetailRow label="Last Updated">
            {formatDateTime(request.updated_at || request.updatedAt)}
          </DetailRow>
        </dl>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Description</p>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {request.description}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-card">
        <h2 className="text-sm font-semibold text-slate-900">Activity history</h2>
        <p className="mt-1 text-xs text-slate-500">
          Status changes and deletions are logged with the author and reason.
        </p>
        <ActivityTimeline activities={activities} />
      </div>

      <ConfirmDialog
        open={Boolean(statusTarget)}
        title={statusTarget ? `Change status to "${statusTarget}"?` : 'Change status?'}
        description={
          statusTarget
            ? `Request #${request.requestId ?? request.id} will move from "${request.status}" to "${statusTarget}". This change is recorded in the activity history.`
            : undefined
        }
        confirmLabel="Update status"
        confirmVariant="primary"
        loading={updating}
        withComment
        commentRequired
        commentLabel="Reason for change"
        commentPlaceholder="Explain why the status is changing…"
        comment={statusComment}
        commentError={statusError}
        onCommentChange={(value) => {
          setStatusComment(value);
          if (statusError) setStatusError('');
        }}
        onConfirm={handleConfirmStatus}
        onCancel={closeStatusChange}
      />

      <ConfirmDialog
        open={confirmOpen}
        title={`Delete request #${request.requestId ?? request.id}?`}
        description="The request will be removed from active lists. The deletion is recorded in the request history."
        confirmLabel="Delete request"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={closeDelete}
      />
    </div>
  );
}
