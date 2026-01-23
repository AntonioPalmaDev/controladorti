-- Create app_role enum for user roles
CREATE TYPE public.app_role AS ENUM ('master', 'regular');

-- Create user_roles table for role-based access control
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL DEFAULT 'regular',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- RLS policies for user_roles (only masters can manage roles)
CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
USING (auth.uid() = user_id);

-- Create devedores (debtors) table to track unpaid debts
CREATE TABLE public.devedores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  colaborador_id UUID NOT NULL REFERENCES public.colaboradores(id) ON DELETE CASCADE,
  mes_referencia TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'devendo', -- 'devendo' or 'quitado'
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT devedores_unique_colab_mes UNIQUE (colaborador_id, mes_referencia)
);

-- Enable RLS on devedores
ALTER TABLE public.devedores ENABLE ROW LEVEL SECURITY;

-- RLS policies for devedores (public read, but only for display purposes)
CREATE POLICY "Devedores são públicos para leitura"
ON public.devedores
FOR SELECT
USING (true);

CREATE POLICY "Devedores podem ser inseridos"
ON public.devedores
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Devedores podem ser atualizados"
ON public.devedores
FOR UPDATE
USING (true);

CREATE POLICY "Devedores podem ser deletados"
ON public.devedores
FOR DELETE
USING (true);

-- Create monthly configuration table
CREATE TABLE public.configuracao_mensal (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  valor_mensal DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  mes_referencia TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on configuracao_mensal
ALTER TABLE public.configuracao_mensal ENABLE ROW LEVEL SECURITY;

-- RLS policies for configuracao_mensal
CREATE POLICY "Configuracao é pública para leitura"
ON public.configuracao_mensal
FOR SELECT
USING (true);

CREATE POLICY "Configuracao pode ser inserida"
ON public.configuracao_mensal
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Configuracao pode ser atualizada"
ON public.configuracao_mensal
FOR UPDATE
USING (true);

-- Add triggers for updated_at
CREATE TRIGGER update_devedores_updated_at
BEFORE UPDATE ON public.devedores
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_configuracao_mensal_updated_at
BEFORE UPDATE ON public.configuracao_mensal
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add indices for performance
CREATE INDEX idx_devedores_colaborador ON public.devedores(colaborador_id);
CREATE INDEX idx_devedores_mes ON public.devedores(mes_referencia);
CREATE INDEX idx_devedores_status ON public.devedores(status);
CREATE INDEX idx_configuracao_mes ON public.configuracao_mensal(mes_referencia);