import { useState, useEffect } from 'react';
import { Payment } from '@/types/payment';

const STORAGE_KEY = 'ti-payments';

export function usePayments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setPayments(JSON.parse(stored));
      } catch {
        setPayments([]);
      }
    }
    setIsLoading(false);
  }, []);

  const savePayments = (newPayments: Payment[]) => {
    setPayments(newPayments);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newPayments));
  };

  const addPayment = (payment: Omit<Payment, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newPayment: Payment = {
      ...payment,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    savePayments([...payments, newPayment]);
    return newPayment;
  };

  const updatePayment = (id: string, updates: Partial<Omit<Payment, 'id' | 'createdAt'>>) => {
    const updatedPayments = payments.map((p) =>
      p.id === id
        ? { ...p, ...updates, updatedAt: new Date().toISOString() }
        : p
    );
    savePayments(updatedPayments);
  };

  const deletePayment = (id: string) => {
    savePayments(payments.filter((p) => p.id !== id));
  };

  return {
    payments,
    isLoading,
    addPayment,
    updatePayment,
    deletePayment,
  };
}
