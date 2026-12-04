'use client';

import { Select } from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { SERVICE_TYPES, STATUSES } from '@/constants/serviceRequest.constants';

export default function RequestsFilters({ filters, onChange, onReset }) {
  const update = (key, value) => onChange({ ...filters, [key]: value, page: 1 });

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_auto]">
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            ⌕
          </span>
          <input
            type="search"
            value={filters.search}
            onChange={(event) => update('search', event.target.value)}
            placeholder="Search by client or company name…"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            aria-label="Search requests"
          />
        </div>

        <Select
          aria-label="Filter by status"
          value={filters.status}
          onChange={(event) => update('status', event.target.value)}
          placeholder="All statuses"
          options={STATUSES}
        />

        <Select
          aria-label="Filter by service type"
          value={filters.serviceType}
          onChange={(event) => update('serviceType', event.target.value)}
          placeholder="All service types"
          options={SERVICE_TYPES}
        />

        <Button variant="secondary" onClick={onReset}>
          Reset
        </Button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
        <span className="font-medium text-slate-600">Sort by due date:</span>
        <button
          type="button"
          onClick={() =>
            onChange({
              ...filters,
              sortBy: 'dueDate',
              sortOrder: filters.sortBy === 'dueDate' && filters.sortOrder === 'asc' ? 'desc' : 'asc',
              page: 1,
            })
          }
          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 font-medium text-slate-600 transition hover:bg-slate-50"
        >
          {filters.sortBy === 'dueDate' && filters.sortOrder === 'asc' ? 'Earliest first ↑' : 'Latest first ↓'}
        </button>
        {filters.sortBy !== 'createdAt' && (
          <button
            type="button"
            onClick={() => onChange({ ...filters, sortBy: 'createdAt', sortOrder: 'desc', page: 1 })}
            className="text-brand-600 hover:underline"
          >
            Clear sort
          </button>
        )}
      </div>
    </div>
  );
}
