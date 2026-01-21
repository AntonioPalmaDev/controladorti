import { useState, useEffect } from 'react';
import { usePagamentos } from '@/hooks/usePagamentos';
import { useColaboradores } from '@/hooks/useColaboradores';
import { useAuth } from '@/hooks/useAuth';
import { getCurrentMonthReference } from '@/types/payment';
import { PagamentoTable } from '@/components/PagamentoTable';
import { ColaboradorManager } from '@/components/ColaboradorManager';
import { MonthFilter } from '@/components/MonthFilter';
import { TokenLogin } from '@/components/TokenLogin';
import { Button } from '@/components/ui/button';
import { Wallet, Eye, EyeOff, Users, RefreshCw, Loader2 } from 'lucide-react';

const Index = () => {
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthReference());
  const [isColabManagerOpen, setIsColabManagerOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const { isAuthenticated, login, logout } = useAuth();
  const {
    colaboradores,
    activeColaboradores,
    addColaborador,
    updateColaborador,
    toggleColaboradorAtivo,
    deleteColaborador,
  } = useColaboradores();

  const {
    pagamentos,
    loading,
    availableMonths,
    stats,
    addPagamento,
    updatePagamento,
    deletePagamento,
    uploadComprovante,
    triggerMonthlyReset,
  } = usePagamentos(selectedMonth);

  // Auto-generate payments on first load of current month
  useEffect(() => {
    const currentMonth = getCurrentMonthReference();
    const hasCurrentMonth = availableMonths.includes(currentMonth);
    
    if (!loading && !hasCurrentMonth && colaboradores.length > 0) {
      // This is the first access of the current month
      triggerMonthlyReset();
    }
  }, [loading, availableMonths, colaboradores.length, triggerMonthlyReset]);

  const handleGeneratePayments = async () => {
    setIsGenerating(true);
    try {
      await triggerMonthlyReset();
      setSelectedMonth(getCurrentMonthReference());
    } finally {
      setIsGenerating(false);
    }
  };

  const formatMonthLabel = (monthRef: string) => {
    const [month, year] = monthRef.split('/');
    const months = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    const monthIndex = parseInt(month, 10) - 1;
    return `${months[monthIndex]} de ${year}`;
  };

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
        {/* Controls Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <MonthFilter
              value={selectedMonth}
              onChange={setSelectedMonth}
              availableMonths={availableMonths}
            />
            <h2 className="text-lg font-semibold text-foreground">
              {formatMonthLabel(selectedMonth)}
            </h2>
          </div>
          
          {isAuthenticated && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={handleGeneratePayments}
                disabled={isGenerating}
                className="gap-2"
              >
                {isGenerating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                Gerar Mês Atual
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsColabManagerOpen(true)}
                className="gap-2"
              >
                <Users className="h-4 w-4" />
                Colaboradores
              </Button>
            </div>
          )}
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-card border rounded-lg p-4 shadow-sm">
            <div className="text-sm text-muted-foreground">Total de Registros</div>
            <div className="text-2xl font-bold text-foreground">{stats.total}</div>
          </div>
          <div className="bg-card border rounded-lg p-4 shadow-sm">
            <div className="text-sm text-muted-foreground flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-success" />
              Pagos
            </div>
            <div className="text-2xl font-bold text-success">{stats.pagos}</div>
          </div>
          <div className="bg-card border rounded-lg p-4 shadow-sm">
            <div className="text-sm text-muted-foreground flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-warning" />
              Pendentes
            </div>
            <div className="text-2xl font-bold text-warning">{stats.pendentes}</div>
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
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <PagamentoTable
            pagamentos={pagamentos}
            colaboradores={activeColaboradores}
            isAuthenticated={isAuthenticated}
            onAdd={addPagamento}
            onUpdate={updatePagamento}
            onDelete={deletePagamento}
            onUpload={uploadComprovante}
          />
        )}
      </main>

      {/* Colaborador Manager */}
      <ColaboradorManager
        isOpen={isColabManagerOpen}
        onClose={() => setIsColabManagerOpen(false)}
        colaboradores={colaboradores}
        onAdd={addColaborador}
        onUpdate={updateColaborador}
        onToggleAtivo={toggleColaboradorAtivo}
        onDelete={deleteColaborador}
      />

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
