'use client';

import { useState } from 'react';
import Link from 'next/link';
import Input, { Select, Textarea } from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import {
  EMPTY_FORM,
  PRIORITIES,
  SERVICE_TYPES,
  STATUSES,
} from '@/constants/serviceRequest.constants';
import { hasErrors, validateServiceRequest } from '@/utils/validation';

export default function RequestForm({
  initialValues = EMPTY_FORM,
  mode = 'create',
  submitting = false,
  onSubmit,
  cancelHref = '/requests',
}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const isEdit = mode === 'edit';

  const setField = (field) => (event) => {
    const { value } = event.target;
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateServiceRequest(values);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;
    if (isEdit) {
      const { status, ...details } = values;
      onSubmit(details);
      return;
    }
    onSubmit(values);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Input
            id="clientName"
            label="Client Name"
            required
            value={values.clientName}
            onChange={setField('clientName')}
            error={errors.clientName}
            placeholder="e.g. Jane Cooper"
            autoComplete="name"
          />

          <Input
            id="email"
            type="email"
            label="Email Address"
            required
            value={values.email}
            onChange={setField('email')}
            error={errors.email}
            placeholder="jane@company.com"
            autoComplete="email"
          />

          <Input
            id="companyName"
            label="Company Name"
            required
            value={values.companyName}
            onChange={setField('companyName')}
            error={errors.companyName}
            placeholder="e.g. Acme Inc."
            autoComplete="organization"
          />

          <Select
            id="serviceType"
            label="Service Type"
            required
            value={values.serviceType}
            onChange={setField('serviceType')}
            error={errors.serviceType}
            placeholder="Select a service"
            options={SERVICE_TYPES}
          />

          <Select
            id="priority"
            label="Priority"
            required
            value={values.priority}
            onChange={setField('priority')}
            error={errors.priority}
            options={PRIORITIES}
          />

          <Select
            id="status"
            label="Status"
            required
            value={values.status}
            onChange={setField('status')}
            error={errors.status}
            options={STATUSES}
            disabled={isEdit}
            hint={
              isEdit
                ? 'Change status from the request view so a reason is recorded in the history.'
                : undefined
            }
          />

          <Input
            id="dueDate"
            type="date"
            label="Due Date"
            required
            value={values.dueDate}
            onChange={setField('dueDate')}
            error={errors.dueDate}
          />

          <div className="hidden sm:block" />

          <Textarea
            id="description"
            label="Description"
            required
            className="sm:col-span-2"
            value={values.description}
            onChange={setField('description')}
            error={errors.description}
            placeholder="Describe the scope of the service request…"
            hint="Minimum 10 characters."
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Link
          href={cancelHref}
          className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
        >
          Cancel
        </Link>
        <Button type="submit" loading={submitting}>
          {mode === 'create' ? 'Create Request' : 'Save Changes'}
        </Button>
      </div>
    </form>
  );
}
