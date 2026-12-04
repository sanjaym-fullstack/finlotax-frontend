'use client';

import { useCallback, useEffect, useState } from 'react';
import { serviceRequestsService } from '@/services/serviceRequests.service';

export const useServiceRequests = (params) => {
  const [requests, setRequests] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey((key) => key + 1), []);
  const paramsKey = JSON.stringify(params);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await serviceRequestsService.getAll(JSON.parse(paramsKey));
        if (!active) return;
        setRequests(response?.data || []);
        setMeta(response?.meta || null);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Failed to load service requests');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [paramsKey, refreshKey]);

  return { requests, meta, loading, error, refresh };
};
