import { useState, useRef } from 'react';
import { Payment, PaymentStatus } from '@/types/payment';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Upload, X } from 'lucide-react';

interface PaymentFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payment: Omit<Payment, 'id' | 'createdAt' | 'updatedAt'>) => void;
  initialData?: Payment;
  title: string;
}

export function PaymentForm({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  title,
}: PaymentFormProps) {
  const [payerName, setPayerName] = useState(initialData?.payerName || '');
  const [referenceMonth, setReferenceMonth] = useState(
    initialData?.referenceMonth || ''
  );
  const [paymentDate, setPaymentDate] = useState(
    initialData?.paymentDate || ''
  );
  const [status, setStatus] = useState<PaymentStatus>(
    initialData?.status || 'pending'
  );
  const [receipt, setReceipt] = useState<string | null>(
    initialData?.receipt || null
  );
  const [receiptFileName, setReceiptFileName] = useState<string | null>(
    initialData?.receiptFileName || null
  );
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!payerName.trim()) {
      newErrors.payerName = 'Nome é obrigatório';
    }
    if (!referenceMonth.trim()) {
      newErrors.referenceMonth = 'Mês/Ano é obrigatório';
    } else if (!/^\d{2}\/\d{4}$/.test(referenceMonth)) {
      newErrors.referenceMonth = 'Formato deve ser MM/AAAA';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      payerName: payerName.trim(),
      referenceMonth,
      paymentDate: paymentDate || null,
      status,
      receipt,
      receiptFileName,
      notes: notes.trim(),
    });
    handleClose();
  };

  const handleClose = () => {
    setPayerName('');
    setReferenceMonth('');
    setPaymentDate('');
    setStatus('pending');
    setReceipt(null);
    setReceiptFileName(null);
    setNotes('');
    setErrors({});
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setReceipt(reader.result as string);
      setReceiptFileName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const removeFile = () => {
    setReceipt(null);
    setReceiptFileName(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="payerName">Nome do Pagador *</Label>
            <Input
              id="payerName"
              value={payerName}
              onChange={(e) => setPayerName(e.target.value)}
              placeholder="Digite o nome..."
            />
            {errors.payerName && (
              <p className="text-sm text-destructive">{errors.payerName}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="referenceMonth">Mês/Ano Referência *</Label>
              <Input
                id="referenceMonth"
                value={referenceMonth}
                onChange={(e) => setReferenceMonth(e.target.value)}
                placeholder="MM/AAAA"
                maxLength={7}
              />
              {errors.referenceMonth && (
                <p className="text-sm text-destructive">
                  {errors.referenceMonth}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="paymentDate">Data de Pagamento</Label>
              <Input
                id="paymentDate"
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Status</Label>
            <Select
              value={status}
              onValueChange={(value: PaymentStatus) => setStatus(value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pendente</SelectItem>
                <SelectItem value="paid">Pago</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Comprovante (opcional)</Label>
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileChange}
                className="hidden"
                id="receipt-upload"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="gap-2"
              >
                <Upload className="h-4 w-4" />
                Upload
              </Button>
              {receiptFileName && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="truncate max-w-[200px]">
                    {receiptFileName}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={removeFile}
                    className="h-6 w-6 p-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Observações opcionais..."
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button type="submit">Salvar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
