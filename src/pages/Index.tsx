import { usePayments } from '@/hooks/usePayments';
import { useAuth } from '@/hooks/useAuth';
import { PaymentTable } from '@/components/PaymentTable';
import { TokenLogin } from '@/components/TokenLogin';
import { Wallet, Eye, EyeOff } from 'lucide-react';

const Index = () => {
  const { payments, addPayment, updatePayment, deletePayment } = usePayments();
  const { isAuthenticated, login, logout } = useAuth();

  // Count statistics
  const totalPayments = payments.length;
  const paidCount = payments.filter((p) => p.status === 'paid').length;
  const pendingCount = payments.filter((p) => p.status === 'pending').length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-primary-foreground/10 p-2 rounded-lg">
                <Wallet className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Controlador de Pagamentos</h1>
                <p className="text-sm text-primary-foreground/80">
                  Comprinha Mensal da TI
                </p>
              </div>
            </div>
            <TokenLogin
              isAuthenticated={isAuthenticated}
              onLogin={login}
              onLogout={logout}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {/* Stats Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-card border rounded-lg p-4 shadow-sm">
            <div className="text-sm text-muted-foreground">Total de Registros</div>
            <div className="text-2xl font-bold text-foreground">{totalPayments}</div>
          </div>
          <div className="bg-card border rounded-lg p-4 shadow-sm">
            <div className="text-sm text-muted-foreground flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-success" />
              Pagos
            </div>
            <div className="text-2xl font-bold text-success">{paidCount}</div>
          </div>
          <div className="bg-card border rounded-lg p-4 shadow-sm">
            <div className="text-sm text-muted-foreground flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-warning" />
              Pendentes
            </div>
            <div className="text-2xl font-bold text-warning">{pendingCount}</div>
          </div>
        </div>

        {/* Access Mode Indicator */}
        <div className="mb-4">
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm ${
              isAuthenticated
                ? 'bg-success/10 text-success'
                : 'bg-muted text-muted-foreground'
            }`}
          >
            {isAuthenticated ? (
              <>
                <Eye className="h-4 w-4" />
                Modo Edição - Você pode adicionar, editar e excluir registros
              </>
            ) : (
              <>
                <EyeOff className="h-4 w-4" />
                Modo Visualização - Entre com o token para editar
              </>
            )}
          </div>
        </div>

        {/* Payment Table */}
        <PaymentTable
          payments={payments}
          isAuthenticated={isAuthenticated}
          onAdd={addPayment}
          onUpdate={updatePayment}
          onDelete={deletePayment}
        />
      </main>

      {/* Footer */}
      <footer className="border-t mt-8 py-4">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Controlador de Pagamentos - Comprinha Mensal da TI</p>
          <p className="text-xs mt-1">Token de acesso: TI-COMPRINHA-2026</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
