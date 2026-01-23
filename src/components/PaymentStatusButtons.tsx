import { PaymentStatus } from '@/types/payment';
import { cn } from '@/lib/utils';
import { Check, Clock } from 'lucide-react';

interface PaymentStatusButtonsProps {
  value: PaymentStatus;
  onChange: (status: PaymentStatus) => void;
  disabled?: boolean;
}

export function PaymentStatusButtons({
  value,
  onChange,
  disabled = false,
}: PaymentStatusButtonsProps) {
  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={() => !disabled && onChange('pendente')}
        disabled={disabled}
        className={cn(
          "flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium transition-all",
          "border-2 focus:outline-none focus:ring-2 focus:ring-offset-2",
          value === 'pendente'
            ? "bg-warning text-warning-foreground border-warning shadow-md scale-[1.02]"
            : "bg-card text-muted-foreground border-border hover:border-warning/50 hover:bg-warning/10",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        <Clock className="h-5 w-5" />
        <span>Pendente</span>
      </button>
      
      <button
        type="button"
        onClick={() => !disabled && onChange('pago')}
        disabled={disabled}
        className={cn(
          "flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium transition-all",
          "border-2 focus:outline-none focus:ring-2 focus:ring-offset-2",
          value === 'pago'
            ? "bg-success text-success-foreground border-success shadow-md scale-[1.02]"
            : "bg-card text-muted-foreground border-border hover:border-success/50 hover:bg-success/10",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        <Check className="h-5 w-5" />
        <span>Pago</span>
      </button>
    </div>
  );
}
