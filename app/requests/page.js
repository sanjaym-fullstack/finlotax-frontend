'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader';
import Button from '@/components/ui/Button';
import Spinner from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import RequestsFilters from '@/components/requests/RequestsFilters';
import RequestsTable from '@/components/requests/RequestsTable';
import Pagination from '@/components/requests/Pagination';
import { DEFAULT_FILTERS } from '@/constants/serviceRequest.constants';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/hooks/useToast';
import { useServiceRequests } from '@/hooks/useServiceRequests';
import { serviceRequestsService } from '@/services/serviceRequests.service';
import { exportRequestsToCsv } from '@/services/export.service';

export default function RequestsPage() {
  const toast = useToast();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const debouncedSearch = useDebounce(filters.search);

  const params = useMemo(
    () => ({
      search: debouncedSearch,
      status: filters.status,
      serviceType: filters.serviceType,
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder,
      page: filters.page,
      limit: filters.limit,
    }),
    [debouncedSearch, filters.status, filters.serviceType, filters.sortBy, filters.sortOrder, filters.page, filters.limit]
  );

  const { requests, meta, loading, error, refresh } = useServiceRequests(params);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [statusChange, setStatusChange] = useState(null);
  const [statusComment, setStatusComment] = useState('');
  const [statusError, setStatusError] = useState('');
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleStatusChange = (id, status) => {
    const target = requests.find((item) => String(item.requestId ?? item.id) === String(id));
    if (!target || target.status === status) return;
    setStatusChange({ id, from: target.status, to: status, clientName: target.clientName });
    setStatusComment('');
    setStatusError('');
  };

  const closeStatusChange = () => {
    if (statusUpdating) return;
    setStatusChange(null);
    setStatusComment('');
    setStatusError('');
  };

  const handleConfirmStatus = async () => {
    if (!statusChange) return;
    if (statusComment.trim().length < 3) {
      setStatusError('Please add a comment (at least 3 characters).');
      return;
    }
    setStatusUpdating(true);
    try {
      await serviceRequestsService.updateStatus(statusChange.id, {
        status: statusChange.to,
        comment: statusComment.trim(),
      });
      toast.success(`Request #${statusChange.id} moved to ${statusChange.to}`);
      setStatusChange(null);
      setStatusComment('');
      refresh();
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    } finally {
      setStatusUpdating(false);
    }
  };

  const closeDelete = () => {
    if (deleting) return;
    setToDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!toDelete) return;
    const id = toDelete.requestId ?? toDelete.id;
    setDeleting(true);
    try {
      await serviceRequestsService.remove(id);
      toast.success(`Request #${id} deleted`);
      setToDelete(null);
      refresh();
      if (requests.length === 1 && filters.page > 1) {
        setFilters((current) => ({ ...current, page: current.page - 1 }));
      }
    } catch (err) {
      toast.error(err.message || 'Failed to delete request');
    } finally {
      setDeleting(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportRequestsToCsv({ search: debouncedSearch, status: filters.status, serviceType: filters.serviceType });
      toast.success('CSV export started');
    } catch (err) {
      toast.error(err.message || 'Failed to export CSV');
    } finally {
      setExporting(false);
    }
  };

  const resetFilters = () => setFilters(DEFAULT_FILTERS);

  const isEmpty = !loading && !error && requests.length === 0;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Service Requests"
        description="Search, filter and manage all client service requests."
        actions={
          <>
            <Button variant="secondary" onClick={handleExport} loading={exporting}>
              Export CSV
            </Button>
            <Link
              href="/requests/new"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-medium text-white transition hover:bg-brand-700"
            >
              <span className="text-base leading-none">+</span>
              New Request
            </Link>
          </>
        }
      />

      <RequestsFilters filters={filters} onChange={setFilters} onReset={resetFilters} />

      {loading ? (
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-20">
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <Spinner /> Loading requests…
          </div>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-rose-200 bg-rose-50 py-16 text-center">
          <p className="text-sm font-medium text-rose-700">{error}</p>
          <Button variant="secondary" size="sm" onClick={refresh}>
            Try again
          </Button>
        </div>
      ) : isEmpty ? (
        <div className="rounded-xl border border-slate-200 bg-white shadow-card">
          <EmptyState
            title="No service requests found"
            description="Try adjusting your search or filters, or create a new service request."
            action={
              <Link
                href="/requests/new"
                className="inline-flex h-10 items-center rounded-lg bg-brand-600 px-4 text-sm font-medium text-white transition hover:bg-brand-700"
              >
                Create Request
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <RequestsTable
            requests={requests}
            onDelete={setToDelete}
            onStatusChange={handleStatusChange}
            updatingId={statusUpdating ? statusChange?.id : null}
          />
          <Pagination
            meta={meta}
            onPageChange={(page) => setFilters((current) => ({ ...current, page }))}
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(statusChange)}
        title={statusChange ? `Change status to "${statusChange.to}"?` : 'Change status?'}
        description={
          statusChange
            ? `Request #${statusChange.id} for ${statusChange.clientName} will move from "${statusChange.from}" to "${statusChange.to}". This change is recorded in the request history.`
            : undefined
        }
        confirmLabel="Update status"
        confirmVariant="primary"
        loading={statusUpdating}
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
        open={Boolean(toDelete)}
        title={toDelete ? `Delete request #${toDelete.requestId ?? toDelete.id}?` : 'Delete request?'}
        description="The request will be removed from active lists. The deletion is recorded in the request history."
        confirmLabel="Delete request"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={closeDelete}
      />
    </div>
  );
}
