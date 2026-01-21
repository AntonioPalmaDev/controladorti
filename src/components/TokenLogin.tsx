import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Lock, LogOut, Shield } from 'lucide-react';

interface TokenLoginProps {
  isAuthenticated: boolean;
  onLogin: (token: string) => boolean;
  onLogout: () => void;
}

export function TokenLogin({ isAuthenticated, onLogin, onLogout }: TokenLoginProps) {
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onLogin(token)) {
      setToken('');
      setError('');
      setIsOpen(false);
    } else {
      setError('Token inválido');
    }
  };

  if (isAuthenticated) {
    return (
      <div className="flex items-center gap-2">
        <span className="flex items-center gap-1.5 text-sm text-success">
          <Shield className="h-4 w-4" />
          Modo Edição
        </span>
        <Button variant="outline" size="sm" onClick={onLogout}>
          <LogOut className="h-4 w-4 mr-1" />
          Sair
        </Button>
      </div>
    );
  }

  if (!isOpen) {
    return (
      <Button variant="outline" size="sm" onClick={() => setIsOpen(true)}>
        <Lock className="h-4 w-4 mr-1" />
        Entrar para Editar
      </Button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <Input
        type="password"
        placeholder="Digite o token..."
        value={token}
        onChange={(e) => setToken(e.target.value)}
        className="w-48 h-9"
      />
      <Button type="submit" size="sm">
        Entrar
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => {
          setIsOpen(false);
          setError('');
          setToken('');
        }}
      >
        Cancelar
      </Button>
      {error && <span className="text-sm text-destructive">{error}</span>}
    </form>
  );
}
