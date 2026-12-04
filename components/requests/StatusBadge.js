import Badge from '@/components/ui/Badge';
import { STATUS_STYLES } from '@/constants/serviceRequest.constants';

export default function StatusBadge({ status }) {
  return <Badge className={STATUS_STYLES[status] || STATUS_STYLES.Pending}>{status || '—'}</Badge>;
}
