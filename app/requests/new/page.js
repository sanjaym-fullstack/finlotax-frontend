'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import RequestForm from '@/components/requests/RequestForm';
import DuplicateRequestDialog from '@/components/requests/DuplicateRequestDialog';
import { EMPTY_FORM } from '@/constants/serviceRequest.constants';
import { serviceRequestsService } from '@/services/serviceRequests.service';
import { useToast } from '@/hooks/useToast';

export default function NewRequestPage() {
  const router = useRouter();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [duplicate, setDuplicate] = useState(null);

  const handleSubmit = async (values) => {
    setSubmitting(true);
    setDuplicate(null);
    try {
      const response = await serviceRequestsService.create(values);
      const id = response?.data?.requestId ?? response?.data?.id;
      toast.success('Service request created successfully');
      router.push(id ? `/requests/${id}` : '/requests');
    } catch (err) {
      if (err.status === 409 && err.code === 'DUPLICATE_REQUEST') {
        setDuplicate(err.data);
      }
      const detail = err.errors?.[0]?.message;
      toast.error(detail || err.message || 'Failed to create request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Create Service Request"
        description="Fill in the details below to log a new client service request."
      />
      <DuplicateRequestDialog duplicate={duplicate} onClose={() => setDuplicate(null)} />
      <RequestForm
        initialValues={EMPTY_FORM}
        mode="create"
        submitting={submitting}
        onSubmit={handleSubmit}
        cancelHref="/requests"
      />
    </div>
  );
}
