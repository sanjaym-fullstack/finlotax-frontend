import Badge from '@/components/ui/Badge';
import { PRIORITY_STYLES } from '@/constants/serviceRequest.constants';

export default function PriorityBadge({ priority }) {
  return (
    <Badge className={PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium}>
      {priority || '—'}
    </Badge>
  );
}
