import { PaymentStatus } from '@/types/payment';
import { Check, Clock } from 'lucide-react';

interface StatusBadgeProps {
  status: PaymentStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  if (status === 'pago') {
    return (
      <span className="status-paid inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium">
        <Check className="h-3 w-3" />
        Pago
      </span>
    );
  }

  return (
    <span className="status-pending inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium">
      <Clock className="h-3 w-3" />
      Pendente
    </span>
  );
}
