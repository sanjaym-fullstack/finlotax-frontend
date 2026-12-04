import { serviceRequestsService } from '@/services/serviceRequests.service';

const escapeCsv = (value) => {
  const text = value === null || value === undefined ? '' : String(value);
  return `"${text.replace(/"/g, '""')}"`;
};

export const exportRequestsToCsv = async (filters = {}) => {
  const response = await serviceRequestsService.getAll({
    ...filters,
    page: 1,
    limit: 100,
  });

  const rows = response?.data || [];
  const headers = [
    'Request ID',
    'Client Name',
    'Email',
    'Company Name',
    'Service Type',
    'Priority',
    'Status',
    'Due Date',
    'Description',
  ];

  const lines = [
    headers.map(escapeCsv).join(','),
    ...rows.map((row) =>
      [
        row.requestId ?? row.id,
        row.clientName,
        row.email,
        row.companyName,
        row.serviceType,
        row.priority,
        row.status,
        row.dueDate,
        row.description,
      ]
        .map(escapeCsv)
        .join(',')
    ),
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `service-requests-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
