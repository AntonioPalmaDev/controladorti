import { FileText, Paperclip } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface ReceiptIndicatorProps {
  receipt: string | null;
  fileName: string | null;
}

export function ReceiptIndicator({ receipt, fileName }: ReceiptIndicatorProps) {
  if (!receipt) {
    return (
      <span className="text-muted-foreground text-sm italic">Sem comprovante</span>
    );
  }

  const isPdf = fileName?.toLowerCase().endsWith('.pdf');

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-1.5 text-primary hover:text-primary">
          <Paperclip className="h-4 w-4" />
          <span className="text-sm">{fileName || 'Comprovante'}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {fileName || 'Comprovante'}
          </DialogTitle>
        </DialogHeader>
        <div className="mt-4 overflow-auto max-h-[60vh]">
          {isPdf ? (
            <iframe
              src={receipt}
              className="w-full h-[500px] border rounded-lg"
              title="Comprovante PDF"
            />
          ) : (
            <img
              src={receipt}
              alt="Comprovante"
              className="max-w-full h-auto rounded-lg"
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
