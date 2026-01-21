export type PaymentStatus = 'pending' | 'paid';

export interface Payment {
  id: string;
  payerName: string;
  referenceMonth: string; // Format: MM/YYYY
  paymentDate: string | null; // ISO date string
  status: PaymentStatus;
  receipt: string | null; // Base64 encoded file or null
  receiptFileName: string | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
}
