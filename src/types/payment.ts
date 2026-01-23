export type PaymentStatus = 'pendente' | 'pago';
export type DebtorStatus = 'devendo' | 'quitado';
export type UserRole = 'master' | 'regular';

export interface Colaborador {
  id: string;
  nome: string;
  ativo: boolean;
  created_at: string;
  updated_at: string;
}

export interface Pagamento {
  id: string;
  colaborador_id: string;
  mes_referencia: string; // Format: MM/YYYY
  data_pagamento: string | null; // ISO date string
  status: PaymentStatus;
  comprovante_url: string | null;
  comprovante_nome: string | null;
  observacoes: string | null;
  created_at: string;
  updated_at: string;
  // Joined data
  colaborador?: Colaborador;
}

export interface Devedor {
  id: string;
  colaborador_id: string;
  mes_referencia: string;
  status: DebtorStatus;
  created_at: string;
  updated_at: string;
  // Joined data
  colaborador?: Colaborador;
}

export interface ConfiguracaoMensal {
  id: string;
  valor_mensal: number;
  mes_referencia: string;
  created_at: string;
  updated_at: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  role: UserRole;
}

// Helper to get current month reference
export function getCurrentMonthReference(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear();
  return `${month}/${year}`;
}

// Helper to parse month reference to Date for sorting
export function parseMonthReference(ref: string): Date {
  const [month, year] = ref.split('/').map(Number);
  return new Date(year, month - 1, 1);
}

// Helper to get previous month reference
export function getPreviousMonthReference(): string {
  const now = new Date();
  now.setMonth(now.getMonth() - 1);
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear();
  return `${month}/${year}`;
}
