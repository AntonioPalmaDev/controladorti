import { useState } from 'react';
import { Pagamento, Colaborador } from '@/types/payment';
import { StatusBadge } from './StatusBadge';
import { ReceiptIndicator } from './ReceiptIndicator';
import { PagamentoForm } from './PagamentoForm';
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

interface PagamentoTableProps {
  pagamentos: Pagamento[];
  colaboradores: Colaborador[];
  isAuthenticated: boolean;
  onAdd: (pagamento: Omit<Pagamento, 'id' | 'created_at' | 'updated_at' | 'colaborador'>) => Promise<void>;
  onUpdate: (id: string, updates: Partial<Pagamento>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onUpload: (file: File) => Promise<string>;
}

export function PagamentoTable({
  pagamentos,
  colaboradores,
  isAuthenticated,
  onAdd,
  onUpdate,
  onDelete,
  onUpload,
}: PagamentoTableProps) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingPagamento, setEditingPagamento] = useState<Pagamento | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    try {
      // Parse as local date to avoid timezone offset issues
      const [year, month, day] = dateString.split('-').map(Number);
      const date = new Date(year, month - 1, day);
      return format(date, 'dd/MM/yyyy', { locale: ptBR });
    } catch {
      return dateString;
    }
  };

  const sortedPagamentos = [...pagamentos].sort((a, b) => {
    // Sort by collaborator name
    const nameA = a.colaborador?.nome || '';
    const nameB = b.colaborador?.nome || '';
    return nameA.localeCompare(nameB);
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
                Colaborador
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
            {sortedPagamentos.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={isAuthenticated ? 6 : 5}
                  className="h-32 text-center"
                >
                  <div className="flex flex-col items-center justify-center text-muted-foreground">
                    <FileSpreadsheet className="h-12 w-12 mb-2 opacity-50" />
                    <p>Nenhum registro encontrado</p>
                    {isAuthenticated && (
                      <p className="text-sm">
                        Clique em "Novo Registro" ou gere os pagamentos do mês
                      </p>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              sortedPagamentos.map((pagamento, index) => (
                <TableRow
                  key={pagamento.id}
                  className={index % 2 === 0 ? 'table-row-even' : 'table-row-odd'}
                >
                  <TableCell className="font-medium">
                    {pagamento.colaborador?.nome || 'Colaborador não encontrado'}
                    {pagamento.colaborador && !pagamento.colaborador.ativo && (
                      <span className="ml-2 text-xs text-muted-foreground">(inativo)</span>
                    )}
                  </TableCell>
                  <TableCell>{formatDate(pagamento.data_pagamento)}</TableCell>
                  <TableCell>
                    <StatusBadge status={pagamento.status} />
                  </TableCell>
                  <TableCell>
                    <ReceiptIndicator
                      receipt={pagamento.comprovante_url}
                      fileName={pagamento.comprovante_nome}
                    />
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate">
                    {pagamento.observacoes || '-'}
                  </TableCell>
                  {isAuthenticated && (
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingPagamento(pagamento)}
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeletingId(pagamento.id)}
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
      <PagamentoForm
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSubmit={onAdd}
        onUpload={onUpload}
        colaboradores={colaboradores}
        title="Novo Registro de Pagamento"
      />

      {/* Edit Payment Modal */}
      {editingPagamento && (
        <PagamentoForm
          isOpen={true}
          onClose={() => setEditingPagamento(null)}
          onSubmit={async (data) => {
            await onUpdate(editingPagamento.id, data);
            setEditingPagamento(null);
          }}
          onUpload={onUpload}
          initialData={editingPagamento}
          colaboradores={colaboradores}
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
