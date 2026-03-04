import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { ConfiguracaoMensal, getCurrentMonthReference } from '@/types/payment';
import { useToast } from '@/hooks/use-toast';

export function useConfiguracao(mesReferencia?: string) {
  const [configuracao, setConfiguracao] = useState<ConfiguracaoMensal | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  
  const mes = mesReferencia || getCurrentMonthReference();

  const fetchConfiguracao = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('configuracao_mensal')
        .select('*')
        .eq('mes_referencia', mes)
        .maybeSingle();

      if (error) throw error;
      
      if (data) {
        setConfiguracao({
          ...data,
          valor_mensal: parseFloat(String(data.valor_mensal)),
        });
      } else {
        setConfiguracao(null);
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('Error fetching configuracao:', error);
      toast({
        title: 'Erro ao carregar configuração',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [mes, toast]);

  useEffect(() => {
    fetchConfiguracao();
  }, [fetchConfiguracao]);

  const setValorMensal = async (valor: number) => {
    try {
      if (configuracao) {
        // Update existing
        const { data, error } = await supabase
          .from('configuracao_mensal')
          .update({ valor_mensal: valor })
          .eq('id', configuracao.id)
          .select()
          .single();

        if (error) throw error;
        
        setConfiguracao({
          ...data,
          valor_mensal: parseFloat(String(data.valor_mensal)),
        });
      } else {
        // Insert new
        const { data, error } = await supabase
          .from('configuracao_mensal')
          .insert({
            mes_referencia: mes,
            valor_mensal: valor,
          })
          .select()
          .single();

        if (error) throw error;
        
        setConfiguracao({
          ...data,
          valor_mensal: parseFloat(String(data.valor_mensal)),
        });
      }
      
      toast({
        title: 'Valor atualizado',
        description: `O valor mensal foi definido como R$ ${valor.toFixed(2)}.`,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('Error setting valor mensal:', error);
      toast({
        title: 'Erro ao atualizar valor',
        description: errorMessage,
        variant: 'destructive',
      });
      throw error;
    }
  };

  const setChavePix = async (chave: string) => {
    try {
      if (configuracao) {
        const { data, error } = await supabase
          .from('configuracao_mensal')
          .update({ chave_pix: chave } as any)
          .eq('id', configuracao.id)
          .select()
          .single();

        if (error) throw error;
        setConfiguracao({
          ...data,
          valor_mensal: parseFloat(String(data.valor_mensal)),
        });
      } else {
        const { data, error } = await supabase
          .from('configuracao_mensal')
          .insert({
            mes_referencia: mes,
            valor_mensal: 0,
            chave_pix: chave,
          } as any)
          .select()
          .single();

        if (error) throw error;
        setConfiguracao({
          ...data,
          valor_mensal: parseFloat(String(data.valor_mensal)),
        });
      }
      
      toast({
        title: 'Chave Pix atualizada',
        description: 'A chave Pix foi salva com sucesso.',
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('Error setting chave pix:', error);
      toast({
        title: 'Erro ao atualizar chave Pix',
        description: errorMessage,
        variant: 'destructive',
      });
      throw error;
    }
  };

  return {
    configuracao,
    valorMensal: configuracao?.valor_mensal ?? 0,
    chavePix: (configuracao as any)?.chave_pix ?? null,
    loading,
    setValorMensal,
    setChavePix,
    refetch: fetchConfiguracao,
  };
}
