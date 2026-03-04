import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Copy, QrCode, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface PixKeyButtonProps {
  pixKey: string | null;
  canEdit: boolean;
  onSave: (key: string) => Promise<void>;
}

export function PixKeyButton({ pixKey, canEdit, onSave }: PixKeyButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editValue, setEditValue] = useState('');
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const handleCopy = async () => {
    if (!pixKey) return;
    try {
      await navigator.clipboard.writeText(pixKey);
      setCopied(true);
      toast({
        title: 'Chave Pix copiada com sucesso!',
        description: 'A chave foi copiada para a área de transferência.',
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({
        title: 'Erro ao copiar',
        description: 'Não foi possível copiar a chave Pix.',
        variant: 'destructive',
      });
    }
  };

  const handleSave = async () => {
    if (!editValue.trim()) return;
    setSaving(true);
    try {
      await onSave(editValue.trim());
      setIsEditOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setIsOpen(true)}
        className="gap-2"
      >
        <QrCode className="h-4 w-4" />
        Chave Pix
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <QrCode className="h-5 w-5" />
              Chave Pix
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {pixKey ? (
              <div
                className="flex items-center gap-2 cursor-pointer group"
                onClick={handleCopy}
              >
                <Input
                  value={pixKey}
                  readOnly
                  className="cursor-pointer bg-muted text-foreground font-mono"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCopy();
                  }}
                  className="shrink-0"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-success" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            ) : (
              <p className="text-muted-foreground text-sm text-center py-4">
                Nenhuma chave Pix cadastrada.
              </p>
            )}

            {canEdit && (
              <div className="flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditValue(pixKey || '');
                    setIsEditOpen(true);
                    setIsOpen(false);
                  }}
                >
                  {pixKey ? 'Alterar Chave' : 'Cadastrar Chave'}
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>{pixKey ? 'Alterar Chave Pix' : 'Cadastrar Chave Pix'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              placeholder="Digite a chave Pix..."
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={saving || !editValue.trim()}>
              Salvar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
