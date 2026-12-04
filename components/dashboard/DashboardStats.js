'use client';

import { useCallback, useEffect, useState } from 'react';
import StatCard from './StatCard';
import Spinner from '@/components/ui/Spinner';
import Button from '@/components/ui/Button';
import { dashboardService } from '@/services/dashboard.service';
import { useToast } from '@/hooks/useToast';

const INITIAL = { total: 0, pending: 0, inProgress: 0, completed: 0 };

export default function DashboardStats() {
  const toast = useToast();
  const [stats, setStats] = useState(INITIAL);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await dashboardService.getStats();
      setStats(response?.data || INITIAL);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard');
      toast.error(err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-20">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <Spinner /> Loading dashboard…
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-rose-200 bg-rose-50 py-16 text-center">
        <p className="text-sm font-medium text-rose-700">{error}</p>
        <Button variant="secondary" size="sm" onClick={load}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Total Requests" value={stats.total} tone="brand" icon="Σ" hint="All service requests" />
      <StatCard label="Pending" value={stats.pending} tone="amber" icon="◷" hint="Awaiting action" />
      <StatCard label="In Progress" value={stats.inProgress} tone="blue" icon="↻" hint="Currently active" />
      <StatCard label="Completed" value={stats.completed} tone="emerald" icon="✓" hint="Delivered" />
    </div>
  );
}
