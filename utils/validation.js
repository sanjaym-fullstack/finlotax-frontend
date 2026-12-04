import { SERVICE_TYPES, PRIORITIES, STATUSES } from '@/constants/serviceRequest.constants';

export const validateServiceRequest = (values) => {
  const errors = {};

  if (!values.clientName?.trim()) {
    errors.clientName = 'Client name is required';
  } else if (values.clientName.trim().length < 2) {
    errors.clientName = 'Client name must be at least 2 characters';
  }

  if (!values.email?.trim()) {
    errors.email = 'Email is required';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Please provide a valid email address';
  }

  if (!values.companyName?.trim()) {
    errors.companyName = 'Company name is required';
  } else if (values.companyName.trim().length < 2) {
    errors.companyName = 'Company name must be at least 2 characters';
  }

  if (!values.serviceType) {
    errors.serviceType = 'Service type is required';
  } else if (!SERVICE_TYPES.includes(values.serviceType)) {
    errors.serviceType = 'Invalid service type';
  }

  if (!values.description?.trim()) {
    errors.description = 'Description is required';
  } else if (values.description.trim().length < 10) {
    errors.description = 'Description must be at least 10 characters';
  }

  if (!values.priority) {
    errors.priority = 'Priority is required';
  } else if (!PRIORITIES.includes(values.priority)) {
    errors.priority = 'Invalid priority';
  }

  if (!values.status) {
    errors.status = 'Status is required';
  } else if (!STATUSES.includes(values.status)) {
    errors.status = 'Invalid status';
  }

  if (!values.dueDate) {
    errors.dueDate = 'Due date is required';
  } else if (Number.isNaN(new Date(values.dueDate).getTime())) {
    errors.dueDate = 'Due date must be a valid date';
  }

  return errors;
};

export const hasErrors = (errors) => Object.keys(errors).length > 0;
