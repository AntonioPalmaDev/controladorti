import { useState } from 'react';
import { Payment } from '@/types/payment';
import { StatusBadge } from './StatusBadge';
import { ReceiptIndicator } from './ReceiptIndicator';
import { PaymentForm } from './PaymentForm';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
import { Edit, Trash2, Plus, FileSpreadsheet } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface PaymentTableProps {
  payments: Payment[];
  isAuthenticated: boolean;
  onAdd: (payment: Omit<Payment, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdate: (id: string, updates: Partial<Payment>) => void;
  onDelete: (id: string) => void;
}

export function PaymentTable({
  payments,
  isAuthenticated,
  onAdd,
  onUpdate,
  onDelete,
}: PaymentTableProps) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    try {
      return format(new Date(dateString), 'dd/MM/yyyy', { locale: ptBR });
    } catch {
      return dateString;
    }
  };

  const sortedPayments = [...payments].sort((a, b) => {
    // Sort by reference month (newest first), then by name
    const [monthA, yearA] = a.referenceMonth.split('/').map(Number);
    const [monthB, yearB] = b.referenceMonth.split('/').map(Number);
    if (yearB !== yearA) return yearB - yearA;
    if (monthB !== monthA) return monthB - monthA;
    return a.payerName.localeCompare(b.payerName);
  });

  return (
    <div className="space-y-4">
      {isAuthenticated && (
        <div className="flex justify-end">
          <Button onClick={() => setIsAddOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Novo Registro
          </Button>
        </div>
      )}

      <div className="border rounded-lg overflow-hidden shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="table-header hover:bg-table-header">
              <TableHead className="text-table-header-foreground font-semibold">
                Nome do Pagador
              </TableHead>
              <TableHead className="text-table-header-foreground font-semibold">
                Mês/Ano
              </TableHead>
              <TableHead className="text-table-header-foreground font-semibold">
                Data Pagamento
              </TableHead>
              <TableHead className="text-table-header-foreground font-semibold">
                Status
              </TableHead>
              <TableHead className="text-table-header-foreground font-semibold">
                Comprovante
              </TableHead>
              <TableHead className="text-table-header-foreground font-semibold">
                Observações
              </TableHead>
              {isAuthenticated && (
                <TableHead className="text-table-header-foreground font-semibold w-24">
                  Ações
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedPayments.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={isAuthenticated ? 7 : 6}
                  className="h-32 text-center"
                >
                  <div className="flex flex-col items-center justify-center text-muted-foreground">
                    <FileSpreadsheet className="h-12 w-12 mb-2 opacity-50" />
                    <p>Nenhum registro encontrado</p>
                    {isAuthenticated && (
                      <p className="text-sm">
                        Clique em "Novo Registro" para adicionar
                      </p>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              sortedPayments.map((payment, index) => (
                <TableRow
                  key={payment.id}
                  className={index % 2 === 0 ? 'table-row-even' : 'table-row-odd'}
                >
                  <TableCell className="font-medium">
                    {payment.payerName}
                  </TableCell>
                  <TableCell>{payment.referenceMonth}</TableCell>
                  <TableCell>{formatDate(payment.paymentDate)}</TableCell>
                  <TableCell>
                    <StatusBadge status={payment.status} />
                  </TableCell>
                  <TableCell>
                    <ReceiptIndicator
                      receipt={payment.receipt}
                      fileName={payment.receiptFileName}
                    />
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate">
                    {payment.notes || '-'}
                  </TableCell>
                  {isAuthenticated && (
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingPayment(payment)}
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeletingId(payment.id)}
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add Payment Modal */}
      <PaymentForm
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSubmit={onAdd}
        title="Novo Registro de Pagamento"
      />

      {/* Edit Payment Modal */}
      {editingPayment && (
        <PaymentForm
          isOpen={true}
          onClose={() => setEditingPayment(null)}
          onSubmit={(data) => {
            onUpdate(editingPayment.id, data);
            setEditingPayment(null);
          }}
          initialData={editingPayment}
          title="Editar Registro de Pagamento"
        />
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este registro? Esta ação não pode
              ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deletingId) {
                  onDelete(deletingId);
                  setDeletingId(null);
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
