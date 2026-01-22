'use client';

import { CheckCircle, FileText, AlertTriangle, AlertOctagon, HelpCircle } from 'lucide-react';
import { type Modalidade, MODALIDADES_CONFIG } from '@/lib/types';

type ModalidadeBadgeSize = 'sm' | 'md' | 'lg' | 'xl';

interface ModalidadeBadgeProps {
  modalidade: Modalidade;
  size?: ModalidadeBadgeSize;
  showFaixa?: boolean;
  showIcon?: boolean;
  className?: string;
}

const iconMap: Record<Modalidade, React.ElementType> = {
  PEQUENO_VALOR: CheckCircle,
  SIMPLIFICADO: FileText,
  SELETIVO: AlertTriangle,
  GRANDE_VULTO: AlertOctagon,
  INDEFINIDO: HelpCircle,
};

const sizeStyles: Record<ModalidadeBadgeSize, {
  container: string;
  icon: number;
  title: string;
  faixa: string;
}> = {
  sm: {
    container: 'px-3 py-2',
    icon: 16,
    title: 'text-sm font-medium',
    faixa: 'text-xs',
  },
  md: {
    container: 'px-4 py-3',
    icon: 20,
    title: 'text-base font-semibold',
    faixa: 'text-sm',
  },
  lg: {
    container: 'px-6 py-4',
    icon: 28,
    title: 'text-xl font-bold',
    faixa: 'text-sm',
  },
  xl: {
    container: 'px-8 py-6',
    icon: 36,
    title: 'text-2xl font-bold',
    faixa: 'text-base',
  },
};

const colorStyles: Record<Modalidade, {
  bg: string;
  border: string;
  text: string;
  iconBg: string;
}> = {
  PEQUENO_VALOR: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    text: 'text-emerald-800',
    iconBg: 'bg-emerald-100',
  },
  SIMPLIFICADO: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-800',
    iconBg: 'bg-blue-100',
  },
  SELETIVO: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-800',
    iconBg: 'bg-amber-100',
  },
  GRANDE_VULTO: {
    bg: 'bg-rose-50',
    border: 'border-rose-200',
    text: 'text-rose-800',
    iconBg: 'bg-rose-100',
  },
  INDEFINIDO: {
    bg: 'bg-slate-50',
    border: 'border-slate-200',
    text: 'text-slate-700',
    iconBg: 'bg-slate-100',
  },
};

export function ModalidadeBadge({
  modalidade,
  size = 'md',
  showFaixa = true,
  showIcon = true,
  className = '',
}: ModalidadeBadgeProps) {
  const config = MODALIDADES_CONFIG[modalidade] || MODALIDADES_CONFIG.INDEFINIDO;
  const Icon = iconMap[modalidade] || iconMap.INDEFINIDO;
  const sizeStyle = sizeStyles[size];
  const colorStyle = colorStyles[modalidade] || colorStyles.INDEFINIDO;

  return (
    <div
      className={`
        inline-flex items-center gap-3 rounded-xl border-2
        ${colorStyle.bg} ${colorStyle.border}
        ${sizeStyle.container}
        ${className}
      `}
    >
      {showIcon && (
        <div className={`p-2 rounded-lg ${colorStyle.iconBg}`}>
          <Icon size={sizeStyle.icon} className={colorStyle.text} />
        </div>
      )}
      
      <div>
        <p className={`${sizeStyle.title} ${colorStyle.text}`}>
          {config.label}
        </p>
        {showFaixa && (
          <p className={`${sizeStyle.faixa} ${colorStyle.text} opacity-75`}>
            {config.faixaSM} • {config.faixaValor}
          </p>
        )}
      </div>
    </div>
  );
}

// Badge inline (compacto)
interface ModalidadeBadgeInlineProps {
  modalidade: Modalidade;
  className?: string;
}

export function ModalidadeBadgeInline({ modalidade, className = '' }: ModalidadeBadgeInlineProps) {
  const config = MODALIDADES_CONFIG[modalidade] || MODALIDADES_CONFIG.INDEFINIDO;
  const colorStyle = colorStyles[modalidade] || colorStyles.INDEFINIDO;

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full
        text-sm font-medium
        ${colorStyle.bg} ${colorStyle.text}
        ${className}
      `}
    >
      <span className={`w-2 h-2 rounded-full ${colorStyle.text.replace('text-', 'bg-').replace('-800', '-500').replace('-700', '-500')}`} />
      {config.label}
    </span>
  );
}

// Card da modalidade com mais detalhes
interface ModalidadeCardProps {
  modalidade: Modalidade;
  valorEmSM?: number | null;
  className?: string;
}

export function ModalidadeCard({ modalidade, valorEmSM, className = '' }: ModalidadeCardProps) {
  const config = MODALIDADES_CONFIG[modalidade] || MODALIDADES_CONFIG.INDEFINIDO;
  const Icon = iconMap[modalidade] || iconMap.INDEFINIDO;
  const colorStyle = colorStyles[modalidade] || colorStyles.INDEFINIDO;

  return (
    <div
      className={`
        rounded-xl border-2 overflow-hidden
        ${colorStyle.bg} ${colorStyle.border}
        ${className}
      `}
    >
      {/* Header com gradiente */}
      <div className={`px-6 py-4 ${colorStyle.iconBg}`}>
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-xl bg-white/50`}>
            <Icon size={32} className={colorStyle.text} />
          </div>
          <div>
            <p className={`text-2xl font-bold ${colorStyle.text}`}>
              {config.label}
            </p>
            <p className={`text-sm ${colorStyle.text} opacity-75`}>
              Modalidade de Compra
            </p>
          </div>
        </div>
      </div>

      {/* Detalhes */}
      <div className="px-6 py-4 bg-white/50">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Faixa em SM
            </p>
            <p className={`text-lg font-semibold ${colorStyle.text}`}>
              {config.faixaSM}
            </p>
          </div>
          {valorEmSM !== null && valorEmSM !== undefined && (
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Valor Atual
              </p>
              <p className={`text-lg font-semibold ${colorStyle.text}`}>
                {valorEmSM.toFixed(2)} SM
              </p>
            </div>
          )}
        </div>
        <p className="text-sm text-slate-600 mt-3">
          {config.faixaValor}
        </p>
      </div>
    </div>
  );
}
