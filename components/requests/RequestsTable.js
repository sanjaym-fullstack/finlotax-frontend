'use client';

import Link from 'next/link';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';
import { STATUSES } from '@/constants/serviceRequest.constants';
import { formatDate, getRequestId, isOverdue } from '@/utils/format';
import { cn } from '@/utils/cn';

const ACTION_LINK =
  'rounded-md px-2 py-1 text-xs font-medium transition hover:bg-slate-100';

export default function RequestsTable({ requests, onDelete, onStatusChange, updatingId }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Request ID</th>
              <th className="px-4 py-3 font-semibold">Client</th>
              <th className="px-4 py-3 font-semibold">Company</th>
              <th className="px-4 py-3 font-semibold">Service Type</th>
              <th className="px-4 py-3 font-semibold">Priority</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Due Date</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {requests.map((request) => {
              const id = getRequestId(request);
              const overdue = isOverdue(request.dueDate, request.status);
              return (
                <tr key={id} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-500">#{id}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{request.clientName}</p>
                    <p className="text-xs text-slate-500">{request.email}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{request.companyName}</td>
                  <td className="px-4 py-3 text-slate-700">{request.serviceType}</td>
                  <td className="px-4 py-3">
                    <PriorityBadge priority={request.priority} />
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={request.status}
                      onChange={(event) => onStatusChange(id, event.target.value)}
                      disabled={updatingId === id}
                      aria-label={`Update status for request ${id}`}
                      className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:opacity-60"
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className={cn('text-sm', overdue ? 'font-semibold text-rose-600' : 'text-slate-700')}>
                      {formatDate(request.dueDate)}
                    </span>
                    {overdue && <p className="text-[11px] font-medium text-rose-500">Overdue</p>}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/requests/${id}`} className={cn(ACTION_LINK, 'text-slate-600')}>
                        View
                      </Link>
                      <Link href={`/requests/${id}/edit`} className={cn(ACTION_LINK, 'text-brand-700')}>
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => onDelete(request)}
                        className={cn(ACTION_LINK, 'text-rose-600 hover:bg-rose-50')}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-slate-100 md:hidden">
        {requests.map((request) => {
          const id = getRequestId(request);
          const overdue = isOverdue(request.dueDate, request.status);
          return (
            <li key={id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-mono text-slate-400">#{id}</p>
                  <p className="font-medium text-slate-900">{request.clientName}</p>
                  <p className="text-xs text-slate-500">{request.companyName}</p>
                </div>
                <PriorityBadge priority={request.priority} />
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <StatusBadge status={request.status} />
                <span>{request.serviceType}</span>
                <span className={cn(overdue && 'font-semibold text-rose-600')}>
                  Due {formatDate(request.dueDate)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={request.status}
                  onChange={(event) => onStatusChange(id, event.target.value)}
                  disabled={updatingId === id}
                  aria-label={`Update status for request ${id}`}
                  className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:opacity-60"
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                <div className="ml-auto flex items-center gap-1">
                  <Link href={`/requests/${id}`} className={cn(ACTION_LINK, 'text-slate-600')}>
                    View
                  </Link>
                  <Link href={`/requests/${id}/edit`} className={cn(ACTION_LINK, 'text-brand-700')}>
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => onDelete(request)}
                    className={cn(ACTION_LINK, 'text-rose-600 hover:bg-rose-50')}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
