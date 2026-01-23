import { useState } from 'react';
import { Devedor, DebtorStatus } from '@/types/payment';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Check, Loader2, Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface DevedoresSectionProps {
  isOpen: boolean;
  onClose: () => void;
  devedores: Devedor[];
  loading: boolean;
  onUpdateStatus: (id: string, status: DebtorStatus) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function DevedoresSection({
  isOpen,
  onClose,
  devedores,
  loading,
  onUpdateStatus,
  onDelete,
}: DevedoresSectionProps) {
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleUpdateStatus = async (id: string, status: DebtorStatus) => {
    setUpdatingId(id);
    try {
      await onUpdateStatus(id, status);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await onDelete(deletingId);
    } finally {
      setDeletingId(null);
    }
  };

  // Group devedores by status
  const devedoresAtivos = devedores.filter(d => d.status === 'devendo');
  const devedoresQuitados = devedores.filter(d => d.status === 'quitado');

  const formatMonth = (mesRef: string) => {
    const [month, year] = mesRef.split('/');
    const months = [
      'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
      'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
    ];
    const monthIndex = parseInt(month, 10) - 1;
    return `${months[monthIndex]}/${year}`;
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Devedores / Inadimplentes
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-auto">
            {loading ? (
              <div className="flex items-center justify-center h-40">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : devedores.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
                <Check className="h-12 w-12 mb-2 text-success" />
                <p>Nenhum devedor registrado</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Active debtors */}
                {devedoresAtivos.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-destructive mb-2 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-destructive" />
                      Devendo ({devedoresAtivos.length})
                    </h3>
                    <div className="border rounded-lg overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow className="table-header">
                            <TableHead className="text-primary-foreground">Colaborador</TableHead>
                            <TableHead className="text-primary-foreground">Mês</TableHead>
                            <TableHead className="text-primary-foreground w-32">Ações</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {devedoresAtivos.map((devedor, index) => (
                            <TableRow 
                              key={devedor.id}
                              className={index % 2 === 0 ? 'table-row-even' : 'table-row-odd'}
                            >
                              <TableCell className="font-medium">
                                {devedor.colaborador?.nome || 'N/A'}
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline" className="bg-warning/10 text-warning border-warning">
                                  {formatMonth(devedor.mes_referencia)}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-1">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleUpdateStatus(devedor.id, 'quitado')}
                                    disabled={updatingId === devedor.id}
                                    className="h-8 gap-1 text-success hover:text-success hover:bg-success/10"
                                  >
                                    {updatingId === devedor.id ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      <Check className="h-4 w-4" />
                                    )}
                                    Quitar
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setDeletingId(devedor.id)}
                                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}

                {/* Settled debtors */}
                {devedoresQuitados.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-success mb-2 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-success" />
                      Quitados ({devedoresQuitados.length})
                    </h3>
                    <div className="border rounded-lg overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow className="table-header">
                            <TableHead className="text-primary-foreground">Colaborador</TableHead>
                            <TableHead className="text-primary-foreground">Mês</TableHead>
                            <TableHead className="text-primary-foreground w-24">Ações</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {devedoresQuitados.map((devedor, index) => (
                            <TableRow 
                              key={devedor.id}
                              className={index % 2 === 0 ? 'table-row-even' : 'table-row-odd'}
                            >
                              <TableCell className="font-medium text-muted-foreground">
                                {devedor.colaborador?.nome || 'N/A'}
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline" className="bg-success/10 text-success border-success">
                                  {formatMonth(devedor.mes_referencia)}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setDeletingId(devedor.id)}
                                  className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover este registro de devedor?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
