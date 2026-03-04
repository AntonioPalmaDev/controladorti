import { useState } from 'react';
import { Colaborador } from '@/types/payment';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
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
import { Switch } from '@/components/ui/switch';
import { Edit, Trash2, Plus, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ColaboradorManagerProps {
  isOpen: boolean;
  onClose: () => void;
  colaboradores: Colaborador[];
  onAdd: (nome: string) => Promise<void>;
  onUpdate: (id: string, updates: Partial<Colaborador>) => Promise<void>;
  onToggleAtivo: (id: string, ativo: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  isMaster: boolean;
}

export function ColaboradorManager({
  isOpen,
  onClose,
  colaboradores,
  onAdd,
  onUpdate,
  onToggleAtivo,
  onDelete,
  isMaster,
}: ColaboradorManagerProps) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [nome, setNome] = useState('');
  const [loading, setLoading] = useState(false);

  // Sort collaborators: active first (alphabetically), then inactive (alphabetically)
  const sortedColaboradores = [...colaboradores].sort((a, b) => {
    // First sort by active status (active first)
    if (a.ativo !== b.ativo) {
      return a.ativo ? -1 : 1;
    }
    // Then sort alphabetically by name
    return a.nome.localeCompare(b.nome);
  });

  const handleAdd = async () => {
    if (!nome.trim()) return;
    setLoading(true);
    try {
      await onAdd(nome.trim());
      setNome('');
      setIsAddOpen(false);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!editingId || !nome.trim()) return;
    setLoading(true);
    try {
      await onUpdate(editingId, { nome: nome.trim() });
      setNome('');
      setEditingId(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    setLoading(true);
    try {
      await onDelete(deletingId);
    } catch {
      // Error handled in hook
    } finally {
      setDeletingId(null);
      setLoading(false);
    }
  };

  const startEdit = (colaborador: Colaborador) => {
    setNome(colaborador.nome);
    setEditingId(colaborador.id);
  };

  const cancelEdit = () => {
    setNome('');
    setEditingId(null);
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Gerenciar Colaboradores
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex justify-end">
              <Button onClick={() => setIsAddOpen(true)} size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                Novo Colaborador
              </Button>
            </div>

            <div className="border rounded-lg max-h-[400px] overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead className="w-24">Ativo</TableHead>
                    <TableHead className="w-24">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedColaboradores.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                        Nenhum colaborador cadastrado
                      </TableCell>
                    </TableRow>
                  ) : (
                    sortedColaboradores.map((colaborador) => (
                      <TableRow 
                        key={colaborador.id}
                        className={cn(
                          "transition-opacity",
                          !colaborador.ativo && "opacity-50"
                        )}
                      >
                        <TableCell className={cn(
                          "font-medium",
                          !colaborador.ativo && 'text-muted-foreground italic'
                        )}>
                          {colaborador.nome}
                          {!colaborador.ativo && (
                            <span className="ml-2 text-xs text-muted-foreground">(inativo)</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={colaborador.ativo}
                            onCheckedChange={(checked) => onToggleAtivo(colaborador.id, checked)}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => startEdit(colaborador)}
                              className="h-8 w-8 p-0"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            {isMaster && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setDeletingId(colaborador.id)}
                                className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={onClose}>
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Novo Colaborador</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              placeholder="Nome do colaborador"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleAdd} disabled={loading || !nome.trim()}>
              Adicionar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editingId} onOpenChange={() => cancelEdit()}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Editar Colaborador</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              placeholder="Nome do colaborador"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleUpdate()}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={cancelEdit}>
              Cancelar
            </Button>
            <Button onClick={handleUpdate} disabled={loading || !nome.trim()}>
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este colaborador? Se ele tiver pagamentos
              registrados, a exclusão não será possível. Considere desativá-lo em vez disso.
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
