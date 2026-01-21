import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Colaborador } from '@/types/payment';
import { useToast } from '@/hooks/use-toast';

export function useColaboradores() {
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchColaboradores = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('colaboradores')
        .select('*')
        .order('nome');

      if (error) throw error;
      setColaboradores(data || []);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('Error fetching colaboradores:', error);
      toast({
        title: 'Erro ao carregar colaboradores',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchColaboradores();
  }, [fetchColaboradores]);

  const addColaborador = async (nome: string) => {
    try {
      const { data, error } = await supabase
        .from('colaboradores')
        .insert({ nome })
        .select()
        .single();

      if (error) throw error;
      
      setColaboradores(prev => [...prev, data].sort((a, b) => a.nome.localeCompare(b.nome)));
      toast({
        title: 'Colaborador adicionado',
        description: `${nome} foi adicionado com sucesso.`,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('Error adding colaborador:', error);
      toast({
        title: 'Erro ao adicionar colaborador',
        description: errorMessage,
        variant: 'destructive',
      });
      throw error;
    }
  };

  const updateColaborador = async (id: string, updates: Partial<Colaborador>) => {
    try {
      const { data, error } = await supabase
        .from('colaboradores')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      
      setColaboradores(prev => 
        prev.map(c => c.id === id ? data : c).sort((a, b) => a.nome.localeCompare(b.nome))
      );
      toast({
        title: 'Colaborador atualizado',
        description: 'As alterações foram salvas.',
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('Error updating colaborador:', error);
      toast({
        title: 'Erro ao atualizar colaborador',
        description: errorMessage,
        variant: 'destructive',
      });
      throw error;
    }
  };

  const toggleColaboradorAtivo = async (id: string, ativo: boolean) => {
    return updateColaborador(id, { ativo });
  };

  const deleteColaborador = async (id: string) => {
    try {
      const { error } = await supabase
        .from('colaboradores')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setColaboradores(prev => prev.filter(c => c.id !== id));
      toast({
        title: 'Colaborador removido',
        description: 'O colaborador foi removido com sucesso.',
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('Error deleting colaborador:', error);
      // Check if it's a foreign key constraint error
      if (errorMessage.includes('violates foreign key constraint')) {
        toast({
          title: 'Não é possível remover',
          description: 'Este colaborador possui pagamentos registrados. Desative-o em vez de remover.',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Erro ao remover colaborador',
          description: errorMessage,
          variant: 'destructive',
        });
      }
      throw error;
    }
  };

  const activeColaboradores = colaboradores.filter(c => c.ativo);

  return {
    colaboradores,
    activeColaboradores,
    loading,
    addColaborador,
    updateColaborador,
    toggleColaboradorAtivo,
    deleteColaborador,
    refetch: fetchColaboradores,
  };
}
