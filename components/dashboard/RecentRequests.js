'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Spinner from '@/components/ui/Spinner';
import Button from '@/components/ui/Button';
import PriorityBadge from '@/components/requests/PriorityBadge';
import StatusBadge from '@/components/requests/StatusBadge';
import { serviceRequestsService } from '@/services/serviceRequests.service';
import { formatDate, getRequestId, isOverdue } from '@/utils/format';
import { cn } from '@/utils/cn';

const LIMIT = 4;

export default function RecentRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await serviceRequestsService.getAll({
        sortBy: 'id',
        sortOrder: 'desc',
        limit: LIMIT,
      });
      setRequests(response?.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load recent requests');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Latest requests</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            The 4 most recently created service requests.
          </p>
        </div>
        <Link href="/requests" className="text-xs font-medium text-brand-700 hover:underline">
          View all
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-10">
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <Spinner /> Loading requests…
          </div>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
          <p className="text-sm font-medium text-rose-700">{error}</p>
          <Button variant="secondary" size="sm" onClick={load}>
            Try again
          </Button>
        </div>
      ) : requests.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-slate-500">
          No service requests yet. Create one to get started.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {requests.map((request) => {
            const id = getRequestId(request);
            const overdue = isOverdue(request.dueDate, request.status);

            return (
              <li
                key={id}
                className="flex flex-wrap items-center gap-3 px-5 py-3 transition hover:bg-slate-50/70"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {request.clientName}
                    </p>
                    <span className="font-mono text-[11px] text-slate-400">#{id}</span>
                  </div>
                  <p className="truncate text-xs text-slate-500">
                    {request.companyName} · {request.serviceType}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <PriorityBadge priority={request.priority} />
                  <StatusBadge status={request.status} />
                </div>

                <span
                  className={cn(
                    'w-24 text-right text-xs',
                    overdue ? 'font-semibold text-rose-600' : 'text-slate-500'
                  )}
                >
                  {formatDate(request.dueDate)}
                </span>

                <Link
                  href={`/requests/${id}`}
                  className="text-xs font-medium text-brand-700 hover:underline"
                >
                  View
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
