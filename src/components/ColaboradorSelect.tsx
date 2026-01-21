import { Colaborador } from '@/types/payment';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface ColaboradorSelectProps {
  value: string;
  onChange: (value: string) => void;
  colaboradores: Colaborador[];
  placeholder?: string;
  disabled?: boolean;
  showInactive?: boolean;
}

export function ColaboradorSelect({
  value,
  onChange,
  colaboradores,
  placeholder = 'Selecione um colaborador',
  disabled = false,
  showInactive = false,
}: ColaboradorSelectProps) {
  const filteredColaboradores = showInactive 
    ? colaboradores 
    : colaboradores.filter(c => c.ativo);

  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {filteredColaboradores.map((colaborador) => (
          <SelectItem key={colaborador.id} value={colaborador.id}>
            {colaborador.nome}
            {!colaborador.ativo && ' (inativo)'}
          </SelectItem>
        ))}
        {filteredColaboradores.length === 0 && (
          <div className="px-2 py-4 text-sm text-muted-foreground text-center">
            Nenhum colaborador disponível
          </div>
        )}
      </SelectContent>
    </Select>
  );
}
