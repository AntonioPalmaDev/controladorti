import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Devedor, DebtorStatus } from '@/types/payment';
import { useToast } from '@/hooks/use-toast';

export function useDevedores() {
  const [devedores, setDevedores] = useState<Devedor[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchDevedores = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('devedores')
        .select(`
          *,
          colaborador:colaboradores(*)
        `)
        .order('mes_referencia', { ascending: false });

      if (error) throw error;
      
      const typedData = (data || []).map(item => ({
        ...item,
        status: item.status as DebtorStatus,
      }));
      
      setDevedores(typedData);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('Error fetching devedores:', error);
      toast({
        title: 'Erro ao carregar devedores',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchDevedores();
  }, [fetchDevedores]);

  const addDevedor = async (colaboradorId: string, mesReferencia: string) => {
    try {
      const { data, error } = await supabase
        .from('devedores')
        .insert({
          colaborador_id: colaboradorId,
          mes_referencia: mesReferencia,
          status: 'devendo'
        })
        .select(`
          *,
          colaborador:colaboradores(*)
        `)
        .single();

      if (error) {
        // Ignore duplicate key error
        if (error.code === '23505') return;
        throw error;
      }
      
      const typedData = {
        ...data,
        status: data.status as DebtorStatus,
      };
      
      setDevedores(prev => [typedData, ...prev]);
    } catch (error: unknown) {
      console.error('Error adding devedor:', error);
    }
  };

  const updateDevedorStatus = async (id: string, status: DebtorStatus) => {
    try {
      const { data, error } = await supabase
        .from('devedores')
        .update({ status })
        .eq('id', id)
        .select(`
          *,
          colaborador:colaboradores(*)
        `)
        .single();

      if (error) throw error;
      
      const typedData = {
        ...data,
        status: data.status as DebtorStatus,
      };
      
      setDevedores(prev => prev.map(d => d.id === id ? typedData : d));
      
      toast({
        title: status === 'quitado' ? 'Dívida quitada' : 'Status atualizado',
        description: 'O status foi atualizado com sucesso.',
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('Error updating devedor:', error);
      toast({
        title: 'Erro ao atualizar devedor',
        description: errorMessage,
        variant: 'destructive',
      });
      throw error;
    }
  };

  const deleteDevedor = async (id: string) => {
    try {
      const { error } = await supabase
        .from('devedores')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setDevedores(prev => prev.filter(d => d.id !== id));
      
      toast({
        title: 'Registro removido',
        description: 'O devedor foi removido da lista.',
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('Error deleting devedor:', error);
      toast({
        title: 'Erro ao remover devedor',
        description: errorMessage,
        variant: 'destructive',
      });
      throw error;
    }
  };

  // Stats
  const stats = {
    total: devedores.length,
    devendo: devedores.filter(d => d.status === 'devendo').length,
    quitado: devedores.filter(d => d.status === 'quitado').length,
  };

  return {
    devedores,
    loading,
    stats,
    addDevedor,
    updateDevedorStatus,
    deleteDevedor,
    refetch: fetchDevedores,
  };
}
