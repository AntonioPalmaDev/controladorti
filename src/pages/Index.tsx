import { useState, useEffect } from 'react';
import { usePagamentos } from '@/hooks/usePagamentos';
import { useColaboradores } from '@/hooks/useColaboradores';
import { useDevedores } from '@/hooks/useDevedores';
import { useConfiguracao } from '@/hooks/useConfiguracao';
import { useAuth } from '@/hooks/useAuth';
import { getCurrentMonthReference, getPreviousMonthReference } from '@/types/payment';
import { PagamentoTable } from '@/components/PagamentoTable';
import { ColaboradorManager } from '@/components/ColaboradorManager';
import { MonthFilter } from '@/components/MonthFilter';
import { TokenLogin } from '@/components/TokenLogin';
import { DevedoresSection } from '@/components/DevedoresSection';
import { ValorMensalDisplay } from '@/components/ValorMensalDisplay';
import { Button } from '@/components/ui/button';
import { PixKeyButton } from '@/components/PixKeyButton';
import { Wallet, Eye, EyeOff, Users, RefreshCw, Loader2, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const Index = () => {
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthReference());
  const [isColabManagerOpen, setIsColabManagerOpen] = useState(false);
  const [isDevedoresOpen, setIsDevedoresOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const { isAuthenticated, isMaster, login, logout } = useAuth();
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

  const {
    devedores,
    loading: devedoresLoading,
    stats: devedoresStats,
    addDevedor,
    updateDevedorStatus,
    deleteDevedor,
  } = useDevedores();

  const {
    valorMensal,
    chavePix,
    loading: configLoading,
    setValorMensal,
    setChavePix,
  } = useConfiguracao(selectedMonth);

  // Auto-generate payments on first load of current month
  useEffect(() => {
    const currentMonth = getCurrentMonthReference();
    const hasCurrentMonth = availableMonths.includes(currentMonth);
    
    if (!loading && !hasCurrentMonth && colaboradores.length > 0) {
      // This is the first access of the current month
      triggerMonthlyReset();
    }
  }, [loading, availableMonths, colaboradores.length, triggerMonthlyReset]);

  // Check for debtors when month changes (previous month pending payments)
  useEffect(() => {
    const checkForDebtors = async () => {
      const prevMonth = getPreviousMonthReference();
      
      // Get pending payments from previous month
      const pendingPrev = pagamentos.filter(
        p => p.mes_referencia === prevMonth && p.status === 'pendente'
      );
      
      // Add them to devedores if not already there
      for (const pag of pendingPrev) {
        await addDevedor(pag.colaborador_id, prevMonth);
      }
    };
    
    if (!loading && selectedMonth === getCurrentMonthReference()) {
      checkForDebtors();
    }
  }, [loading, selectedMonth, pagamentos, addDevedor]);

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
        {/* Monthly Amount Display */}
        <div className="mb-6">
          <ValorMensalDisplay
            valor={valorMensal}
            canEdit={isMaster}
            loading={configLoading}
            onSave={setValorMensal}
          />
        </div>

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
          
          <div className="flex items-center gap-2 flex-wrap">
            <PixKeyButton
              pixKey={chavePix}
              canEdit={isMaster}
              onSave={setChavePix}
            />
            {isAuthenticated && (
              <>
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
              </>
            )}
              {/* Debtors button - only for Master */}
              {isMaster && (
                <Button
                  variant="outline"
                  onClick={() => setIsDevedoresOpen(true)}
                  className="gap-2 border-destructive/50 hover:bg-destructive/10"
                >
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                  Devedores
                  {devedoresStats.devendo > 0 && (
                    <Badge variant="destructive" className="ml-1">
                      {devedoresStats.devendo}
                    </Badge>
                  )}
                </Button>
              )}
          </div>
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
                ? isMaster
                  ? 'bg-primary/10 text-primary'
                  : 'bg-success/10 text-success'
                : 'bg-muted text-muted-foreground'
            }`}
          >
            {isAuthenticated ? (
              isMaster ? (
                <>
                  <Eye className="h-4 w-4" />
                  Modo Master - Acesso completo ao sistema
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4" />
                  Modo Edição - Você pode adicionar, editar e excluir registros
                </>
              )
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
        isMaster={isMaster}
      />

      {/* Devedores Section - Only for Master */}
      {isMaster && (
        <DevedoresSection
          isOpen={isDevedoresOpen}
          onClose={() => setIsDevedoresOpen(false)}
          devedores={devedores}
          loading={devedoresLoading}
          onUpdateStatus={updateDevedorStatus}
          onDelete={deleteDevedor}
        />
      )}

      {/* Footer */}
      <footer className="border-t mt-8 py-4">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Controlador de Pagamentos - Comprinha Mensal da TI</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
