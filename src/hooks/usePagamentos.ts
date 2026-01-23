import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Pagamento, PaymentStatus, getCurrentMonthReference } from '@/types/payment';
import { useToast } from '@/hooks/use-toast';

export function usePagamentos(mesReferencia?: string) {
  const [pagamentos, setPagamentos] = useState<Pagamento[]>([]);
  const [loading, setLoading] = useState(true);
  const [availableMonths, setAvailableMonths] = useState<string[]>([]);
  const { toast } = useToast();

  const fetchPagamentos = useCallback(async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('pagamentos')
        .select(`
          *,
          colaborador:colaboradores(*)
        `)
        .order('created_at', { ascending: false });

      if (mesReferencia) {
        query = query.eq('mes_referencia', mesReferencia);
      }

      const { data, error } = await query;

      if (error) throw error;
      
      // Cast status to PaymentStatus
      const typedData = (data || []).map(item => ({
        ...item,
        status: item.status as PaymentStatus,
      }));
      
      setPagamentos(typedData);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('Error fetching pagamentos:', error);
      toast({
        title: 'Erro ao carregar pagamentos',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [mesReferencia, toast]);

  const fetchAvailableMonths = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('pagamentos')
        .select('mes_referencia')
        .order('mes_referencia', { ascending: false });

      if (error) throw error;

      const uniqueMonths = [...new Set(data?.map(p => p.mes_referencia) || [])];
      
      // Add current month if not in list
      const currentMonth = getCurrentMonthReference();
      if (!uniqueMonths.includes(currentMonth)) {
        uniqueMonths.unshift(currentMonth);
      }

      // Sort months (newest first)
      uniqueMonths.sort((a, b) => {
        const [monthA, yearA] = a.split('/').map(Number);
        const [monthB, yearB] = b.split('/').map(Number);
        if (yearB !== yearA) return yearB - yearA;
        return monthB - monthA;
      });

      setAvailableMonths(uniqueMonths);
    } catch (error: unknown) {
      console.error('Error fetching available months:', error);
    }
  }, []);

  useEffect(() => {
    fetchPagamentos();
    fetchAvailableMonths();
  }, [fetchPagamentos, fetchAvailableMonths]);

  const triggerMonthlyReset = useCallback(async () => {
    try {
      const { data, error } = await supabase.functions.invoke('monthly-reset');
      
      if (error) throw error;
      
      toast({
        title: 'Pagamentos gerados',
        description: `${data.created} novos registros criados para ${data.mes_referencia}.`,
      });
      
      await fetchPagamentos();
      await fetchAvailableMonths();
      
      return data;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('Error triggering monthly reset:', error);
      toast({
        title: 'Erro ao gerar pagamentos',
        description: errorMessage,
        variant: 'destructive',
      });
      throw error;
    }
  }, [fetchPagamentos, fetchAvailableMonths, toast]);

  const addPagamento = async (pagamento: Omit<Pagamento, 'id' | 'created_at' | 'updated_at' | 'colaborador'>) => {
    try {
      const { data, error } = await supabase
        .from('pagamentos')
        .insert(pagamento)
        .select(`
          *,
          colaborador:colaboradores(*)
        `)
        .single();

      if (error) throw error;
      
      const typedData = {
        ...data,
        status: data.status as PaymentStatus,
      };
      
      setPagamentos(prev => [typedData, ...prev]);
      await fetchAvailableMonths();
      
      toast({
        title: 'Pagamento adicionado',
        description: 'O registro foi criado com sucesso.',
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('Error adding pagamento:', error);
      
      if (errorMessage.includes('duplicate key')) {
        toast({
          title: 'Pagamento já existe',
          description: 'Já existe um registro para este colaborador neste mês.',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Erro ao adicionar pagamento',
          description: errorMessage,
          variant: 'destructive',
        });
      }
      throw error;
    }
  };

  const updatePagamento = async (id: string, updates: Partial<Pagamento>) => {
    try {
      // Remove joined data from updates
      const { colaborador, ...cleanUpdates } = updates;
      
      const { data, error } = await supabase
        .from('pagamentos')
        .update(cleanUpdates)
        .eq('id', id)
        .select(`
          *,
          colaborador:colaboradores(*)
        `)
        .single();

      if (error) throw error;
      
      const typedData = {
        ...data,
        status: data.status as PaymentStatus,
      };
      
      setPagamentos(prev => prev.map(p => p.id === id ? typedData : p));
      
      toast({
        title: 'Pagamento atualizado',
        description: 'As alterações foram salvas.',
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('Error updating pagamento:', error);
      toast({
        title: 'Erro ao atualizar pagamento',
        description: errorMessage,
        variant: 'destructive',
      });
      throw error;
    }
  };

  const deletePagamento = async (id: string) => {
    try {
      const { error } = await supabase
        .from('pagamentos')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setPagamentos(prev => prev.filter(p => p.id !== id));
      await fetchAvailableMonths();
      
      toast({
        title: 'Pagamento removido',
        description: 'O registro foi removido com sucesso.',
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('Error deleting pagamento:', error);
      toast({
        title: 'Erro ao remover pagamento',
        description: errorMessage,
        variant: 'destructive',
      });
      throw error;
    }
  };

  const uploadComprovante = async (file: File): Promise<string> => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `comprovantes/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('comprovantes')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('comprovantes')
        .getPublicUrl(filePath);

      return urlData.publicUrl;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('Error uploading comprovante:', error);
      toast({
        title: 'Erro ao enviar comprovante',
        description: errorMessage,
        variant: 'destructive',
      });
      throw error;
    }
  };

  // Statistics
  const stats = {
    total: pagamentos.length,
    pagos: pagamentos.filter(p => p.status === 'pago').length,
    pendentes: pagamentos.filter(p => p.status === 'pendente').length,
  };

  return {
    pagamentos,
    loading,
    availableMonths,
    stats,
    addPagamento,
    updatePagamento,
    deletePagamento,
    uploadComprovante,
    triggerMonthlyReset,
    refetch: fetchPagamentos,
  };
}
