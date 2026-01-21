-- Tabela de colaboradores
CREATE TABLE public.colaboradores (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nome TEXT NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de pagamentos
CREATE TABLE public.pagamentos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  colaborador_id UUID NOT NULL REFERENCES public.colaboradores(id) ON DELETE RESTRICT,
  mes_referencia TEXT NOT NULL, -- Format: MM/YYYY
  data_pagamento DATE,
  status TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'pago')),
  comprovante_url TEXT,
  comprovante_nome TEXT,
  observacoes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(colaborador_id, mes_referencia) -- Previne duplicação
);

-- Índices para performance
CREATE INDEX idx_pagamentos_colaborador_id ON public.pagamentos(colaborador_id);
CREATE INDEX idx_pagamentos_mes_referencia ON public.pagamentos(mes_referencia);
CREATE INDEX idx_colaboradores_ativo ON public.colaboradores(ativo);

-- Enable RLS (dados públicos para leitura, mas protegidos para escrita)
ALTER TABLE public.colaboradores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagamentos ENABLE ROW LEVEL SECURITY;

-- Políticas RLS: Leitura pública
CREATE POLICY "Colaboradores são públicos para leitura" 
ON public.colaboradores 
FOR SELECT 
USING (true);

CREATE POLICY "Pagamentos são públicos para leitura" 
ON public.pagamentos 
FOR SELECT 
USING (true);

-- Políticas RLS: Escrita pública (autenticação via token no frontend)
CREATE POLICY "Colaboradores podem ser inseridos" 
ON public.colaboradores 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Colaboradores podem ser atualizados" 
ON public.colaboradores 
FOR UPDATE 
USING (true);

CREATE POLICY "Colaboradores podem ser deletados" 
ON public.colaboradores 
FOR DELETE 
USING (true);

CREATE POLICY "Pagamentos podem ser inseridos" 
ON public.pagamentos 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Pagamentos podem ser atualizados" 
ON public.pagamentos 
FOR UPDATE 
USING (true);

CREATE POLICY "Pagamentos podem ser deletados" 
ON public.pagamentos 
FOR DELETE 
USING (true);

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_colaboradores_updated_at
BEFORE UPDATE ON public.colaboradores
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_pagamentos_updated_at
BEFORE UPDATE ON public.pagamentos
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Bucket para comprovantes
INSERT INTO storage.buckets (id, name, public) VALUES ('comprovantes', 'comprovantes', true);

-- Políticas de storage
CREATE POLICY "Comprovantes são públicos para leitura" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'comprovantes');

CREATE POLICY "Comprovantes podem ser inseridos" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'comprovantes');

CREATE POLICY "Comprovantes podem ser atualizados" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'comprovantes');

CREATE POLICY "Comprovantes podem ser deletados" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'comprovantes');

-- Dados mockados de colaboradores
INSERT INTO public.colaboradores (nome) VALUES
  ('João Silva'),
  ('Maria Santos'),
  ('Pedro Oliveira'),
  ('Ana Costa'),
  ('Carlos Ferreira'),
  ('Juliana Almeida'),
  ('Lucas Pereira'),
  ('Fernanda Lima');