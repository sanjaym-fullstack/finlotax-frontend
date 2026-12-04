'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader';
import Spinner from '@/components/ui/Spinner';
import RequestForm from '@/components/requests/RequestForm';
import DuplicateRequestDialog from '@/components/requests/DuplicateRequestDialog';
import { EMPTY_FORM } from '@/constants/serviceRequest.constants';
import { serviceRequestsService } from '@/services/serviceRequests.service';
import { useToast } from '@/hooks/useToast';
import { toDateInputValue } from '@/utils/format';

const mapToForm = (request) => ({
  clientName: request.clientName || '',
  email: request.email || '',
  companyName: request.companyName || '',
  serviceType: request.serviceType || '',
  description: request.description || '',
  priority: request.priority || 'Medium',
  status: request.status || 'Pending',
  dueDate: toDateInputValue(request.dueDate),
});

export default function EditRequestPage() {
  const params = useParams();
  const router = useRouter();
  const toast = useToast();
  const id = params?.id;

  const [initialValues, setInitialValues] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [duplicate, setDuplicate] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await serviceRequestsService.getById(id);
        if (active) setInitialValues(mapToForm(response?.data || {}));
      } catch (err) {
        if (active) setError(err.message || 'Failed to load request');
      } finally {
        if (active) setLoading(false);
      }
    };
    if (id) load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (values) => {
    setSubmitting(true);
    setDuplicate(null);
    try {
      await serviceRequestsService.update(id, values);
      toast.success('Service request updated successfully');
      router.push(`/requests/${id}`);
    } catch (err) {
      if (err.status === 409 && err.code === 'DUPLICATE_REQUEST') {
        setDuplicate(err.data);
      }
      const detail = err.errors?.[0]?.message;
      toast.error(detail || err.message || 'Failed to update request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Edit Request #${id}`}
        description="Update the details of this service request."
        actions={
          <Link
            href={`/requests/${id}`}
            className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
          >
            Cancel
          </Link>
        }
      />

      {loading ? (
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-20">
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <Spinner /> Loading request…
          </div>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-rose-200 bg-rose-50 py-16 text-center">
          <p className="text-sm font-medium text-rose-700">{error}</p>
          <Link
            href="/requests"
            className="inline-flex h-10 items-center rounded-lg bg-brand-600 px-4 text-sm font-medium text-white transition hover:bg-brand-700"
          >
            Back to requests
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <DuplicateRequestDialog duplicate={duplicate} onClose={() => setDuplicate(null)} />
          <RequestForm
            initialValues={initialValues}
            mode="edit"
            submitting={submitting}
            onSubmit={handleSubmit}
            cancelHref={`/requests/${id}`}
          />
        </div>
      )}
    </div>
  );
}
