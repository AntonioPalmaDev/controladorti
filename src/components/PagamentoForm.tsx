import { useState, useRef } from 'react';
import { Pagamento, PaymentStatus, Colaborador, getCurrentMonthReference } from '@/types/payment';
import { ColaboradorSelect } from './ColaboradorSelect';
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
import { Upload, X, Loader2 } from 'lucide-react';

interface PagamentoFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (pagamento: Omit<Pagamento, 'id' | 'created_at' | 'updated_at' | 'colaborador'>) => Promise<void>;
  onUpload: (file: File) => Promise<string>;
  initialData?: Pagamento;
  colaboradores: Colaborador[];
  title: string;
}

export function PagamentoForm({
  isOpen,
  onClose,
  onSubmit,
  onUpload,
  initialData,
  colaboradores,
  title,
}: PagamentoFormProps) {
  const [colaboradorId, setColaboradorId] = useState(initialData?.colaborador_id || '');
  const [mesReferencia, setMesReferencia] = useState(
    initialData?.mes_referencia || getCurrentMonthReference()
  );
  const [dataPagamento, setDataPagamento] = useState(
    initialData?.data_pagamento || ''
  );
  const [status, setStatus] = useState<PaymentStatus>(
    initialData?.status || 'pendente'
  );
  const [comprovanteUrl, setComprovanteUrl] = useState<string | null>(
    initialData?.comprovante_url || null
  );
  const [comprovanteNome, setComprovanteNome] = useState<string | null>(
    initialData?.comprovante_nome || null
  );
  const [observacoes, setObservacoes] = useState(initialData?.observacoes || '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!colaboradorId) {
      newErrors.colaboradorId = 'Selecione um colaborador';
    }
    if (!mesReferencia.trim()) {
      newErrors.mesReferencia = 'Mês/Ano é obrigatório';
    } else if (!/^\d{2}\/\d{4}$/.test(mesReferencia)) {
      newErrors.mesReferencia = 'Formato deve ser MM/AAAA';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await onSubmit({
        colaborador_id: colaboradorId,
        mes_referencia: mesReferencia,
        data_pagamento: dataPagamento || null,
        status,
        comprovante_url: comprovanteUrl,
        comprovante_nome: comprovanteNome,
        observacoes: observacoes.trim() || null,
      });
      handleClose();
    } catch {
      // Error handled in hook
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setColaboradorId('');
    setMesReferencia(getCurrentMonthReference());
    setDataPagamento('');
    setStatus('pendente');
    setComprovanteUrl(null);
    setComprovanteNome(null);
    setObservacoes('');
    setErrors({});
    onClose();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const url = await onUpload(file);
      setComprovanteUrl(url);
      setComprovanteNome(file.name);
    } catch {
      // Error handled in hook
    } finally {
      setUploading(false);
    }
  };

  const removeFile = () => {
    setComprovanteUrl(null);
    setComprovanteNome(null);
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
            <Label>Colaborador *</Label>
            <ColaboradorSelect
              value={colaboradorId}
              onChange={setColaboradorId}
              colaboradores={colaboradores}
              disabled={!!initialData}
            />
            {errors.colaboradorId && (
              <p className="text-sm text-destructive">{errors.colaboradorId}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="mesReferencia">Mês/Ano Referência *</Label>
              <Input
                id="mesReferencia"
                value={mesReferencia}
                onChange={(e) => setMesReferencia(e.target.value)}
                placeholder="MM/AAAA"
                maxLength={7}
                disabled={!!initialData}
              />
              {errors.mesReferencia && (
                <p className="text-sm text-destructive">
                  {errors.mesReferencia}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="dataPagamento">Data de Pagamento</Label>
              <Input
                id="dataPagamento"
                type="date"
                value={dataPagamento}
                onChange={(e) => setDataPagamento(e.target.value)}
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
                <SelectItem value="pendente">Pendente</SelectItem>
                <SelectItem value="pago">Pago</SelectItem>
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
                id="comprovante-upload"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="gap-2"
                disabled={uploading}
              >
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                Upload
              </Button>
              {comprovanteNome && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="truncate max-w-[200px]">
                    {comprovanteNome}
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
            <Label htmlFor="observacoes">Observações</Label>
            <Textarea
              id="observacoes"
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Observações opcionais..."
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Salvar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
