'use client';

import { SALARIO_MINIMO, type Modalidade } from '@/lib/types';

interface ValorTermometroProps {
  valorEmSM: number | null;
  modalidade: Modalidade;
  className?: string;
}

// Faixas de SM para cada modalidade
const faixas = [
  { max: 2, label: 'Pequeno Valor', color: 'bg-emerald-500', modalidade: 'PEQUENO_VALOR' },
  { max: 10, label: 'Simplificado', color: 'bg-blue-500', modalidade: 'SIMPLIFICADO' },
  { max: 100, label: 'Seletivo', color: 'bg-amber-500', modalidade: 'SELETIVO' },
  { max: Infinity, label: 'Grande Vulto', color: 'bg-rose-500', modalidade: 'GRANDE_VULTO' },
] as const;

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function ValorTermometro({ valorEmSM, modalidade, className = '' }: ValorTermometroProps) {
  // Se não houver valor, mostra termômetro vazio
  const sm = valorEmSM || 0;
  const valorReais = sm * SALARIO_MINIMO;

  // Calcular a posição do indicador (0-100%)
  // Usamos escala logarítmica para melhor visualização
  const calculatePosition = (value: number): number => {
    if (value <= 2) return (value / 2) * 25;
    if (value <= 10) return 25 + ((value - 2) / 8) * 25;
    if (value <= 100) return 50 + ((value - 10) / 90) * 25;
    return Math.min(100, 75 + Math.min(25, (Math.log10(value / 100) * 25)));
  };

  const position = calculatePosition(sm);

  // Encontrar faixa atual
  const faixaAtual = faixas.find(f => f.modalidade === modalidade) || faixas[0];

  return (
    <div className={`${className}`}>
      {/* Cabeçalho com valores */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <span className="text-sm font-medium text-slate-500">Valor Estimado</span>
          <p className="text-2xl font-bold text-slate-900">
            {valorEmSM !== null ? `${sm.toFixed(2)} SM` : '-'}
          </p>
        </div>
        <div className="text-right">
          <span className="text-sm font-medium text-slate-500">Em Reais</span>
          <p className="text-lg font-semibold text-slate-700">
            {valorEmSM !== null ? formatCurrency(valorReais) : '-'}
          </p>
        </div>
      </div>

      {/* Barra do termômetro */}
      <div className="relative">
        {/* Fundo com gradiente */}
        <div className="h-4 rounded-full bg-slate-200 overflow-hidden">
          <div className="h-full flex">
            <div className="w-1/4 bg-emerald-500" />
            <div className="w-1/4 bg-blue-500" />
            <div className="w-1/4 bg-amber-500" />
            <div className="w-1/4 bg-rose-500" />
          </div>
        </div>

        {/* Indicador de posição */}
        {valorEmSM !== null && (
          <div
            className="absolute top-1/2 -translate-y-1/2 transition-all duration-500 ease-out"
            style={{ left: `${position}%` }}
          >
            <div className="relative">
              {/* Triângulo indicador */}
              <div
                className={`
                  w-4 h-4 -ml-2 rounded-full border-4 border-white shadow-lg
                  ${faixaAtual.color}
                `}
              />
              {/* Tooltip com valor */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
                <div className="bg-slate-900 text-white text-xs font-medium px-2 py-1 rounded shadow-lg">
                  {sm.toFixed(1)} SM
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Labels das faixas */}
        <div className="flex mt-2 text-xs text-slate-500">
          <div className="w-1/4 text-center">
            <span className="font-medium">&lt; 2</span>
          </div>
          <div className="w-1/4 text-center">
            <span className="font-medium">2-10</span>
          </div>
          <div className="w-1/4 text-center">
            <span className="font-medium">10-100</span>
          </div>
          <div className="w-1/4 text-center">
            <span className="font-medium">&gt; 100</span>
          </div>
        </div>
      </div>

      {/* SM Base */}
      <p className="text-xs text-slate-400 mt-3 text-center">
        SM Base: {formatCurrency(SALARIO_MINIMO)} (2026)
      </p>
    </div>
  );
}

// Versão compacta do termômetro
interface ValorTermometroCompactProps {
  valorEmSM: number | null;
  className?: string;
}

export function ValorTermometroCompact({ valorEmSM, className = '' }: ValorTermometroCompactProps) {
  const sm = valorEmSM || 0;
  const valorReais = sm * SALARIO_MINIMO;

  const calculatePosition = (value: number): number => {
    if (value <= 2) return (value / 2) * 25;
    if (value <= 10) return 25 + ((value - 2) / 8) * 25;
    if (value <= 100) return 50 + ((value - 10) / 90) * 25;
    return Math.min(100, 75 + Math.min(25, (Math.log10(value / 100) * 25)));
  };

  const position = calculatePosition(sm);

  return (
    <div className={`${className}`}>
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
            <div className="h-full flex">
              <div className="w-1/4 bg-emerald-500" />
              <div className="w-1/4 bg-blue-500" />
              <div className="w-1/4 bg-amber-500" />
              <div className="w-1/4 bg-rose-500" />
            </div>
          </div>
          {valorEmSM !== null && (
            <div
              className="relative -mt-1 transition-all duration-500"
              style={{ left: `calc(${position}% - 4px)` }}
            >
              <div className="w-2 h-2 bg-slate-900 rounded-full border-2 border-white shadow" />
            </div>
          )}
        </div>
        <div className="text-sm font-semibold text-slate-900 whitespace-nowrap">
          {valorEmSM !== null ? `${sm.toFixed(1)} SM` : '-'}
        </div>
      </div>
      <p className="text-xs text-slate-500 mt-1">
        {valorEmSM !== null ? formatCurrency(valorReais) : '-'}
      </p>
    </div>
  );
}
