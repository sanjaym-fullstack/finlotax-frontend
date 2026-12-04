'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import { formatDate } from '@/utils/format';

export default function DuplicateRequestDialog({ duplicate, onClose }) {
  useEffect(() => {
    if (!duplicate) return undefined;

    const handler = (event) => {
      if (event.key === 'Escape') onClose?.();
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [duplicate, onClose]);

  if (!duplicate) return null;

  const { requestId, status, createdAt } = duplicate;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="duplicate-title"
        className="relative w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
      >
        <h2 id="duplicate-title" className="text-lg font-semibold text-slate-900">
          Duplicate request
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          An active request already exists for this client and service. View it, or close
          this dialog, change the details and submit again.
        </p>

        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3">
          <p className="text-sm font-medium text-amber-900">Request #{requestId}</p>
          <p className="mt-1 text-xs text-amber-800">
            {status ? `Status: ${status}` : ''}
            {status && createdAt ? ' · ' : ''}
            {createdAt ? `Created: ${formatDate(createdAt)}` : ''}
          </p>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Link
            href={`/requests/${requestId}`}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-brand-600 px-4 text-sm font-medium text-white transition hover:bg-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          >
            View existing request
          </Link>
        </div>
      </div>
    </div>
  );
}
