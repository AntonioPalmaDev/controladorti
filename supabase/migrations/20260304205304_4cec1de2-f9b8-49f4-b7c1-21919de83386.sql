
-- Add chave_pix column to configuracao_mensal
ALTER TABLE public.configuracao_mensal ADD COLUMN IF NOT EXISTS chave_pix text DEFAULT NULL;
