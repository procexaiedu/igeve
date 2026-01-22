'use client';

import { Check, X, AlertTriangle, HelpCircle } from 'lucide-react';
import type { Certidao, StatusCND } from '@/lib/types';

interface CNDTableProps {
  certidoes: Certidao[];
  className?: string;
}

const statusConfig: Record<StatusCND, {
  icon: React.ElementType;
  label: string;
  bgColor: string;
  textColor: string;
  iconColor: string;
}> = {
  VALIDA: {
    icon: Check,
    label: 'Válida',
    bgColor: 'bg-emerald-50',
    textColor: 'text-emerald-800',
    iconColor: 'text-emerald-600',
  },
  VENCIDA: {
    icon: AlertTriangle,
    label: 'Vencida',
    bgColor: 'bg-rose-50',
    textColor: 'text-rose-800',
    iconColor: 'text-rose-600',
  },
  CNPJ_DIVERGENTE: {
    icon: X,
    label: 'CNPJ Divergente',
    bgColor: 'bg-amber-50',
    textColor: 'text-amber-800',
    iconColor: 'text-amber-600',
  },
  NAO_APRESENTADA: {
    icon: HelpCircle,
    label: 'Não Apresentada',
    bgColor: 'bg-slate-50',
    textColor: 'text-slate-600',
    iconColor: 'text-slate-400',
  },
};

export function CNDTable({ certidoes, className = '' }: CNDTableProps) {
  const validas = certidoes.filter(c => c.status === 'VALIDA').length;
  const total = certidoes.length;

  return (
    <div className={`${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-900">Certidões</h3>
        <span
          className={`
            text-sm font-medium px-2.5 py-1 rounded-full
            ${validas === total
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-amber-100 text-amber-800'
            }
          `}
        >
          {validas}/{total} válidas
        </span>
      </div>

      {/* Tabela */}
      <div className="overflow-hidden rounded-lg border border-slate-200">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="text-left text-xs font-semibold text-slate-600 uppercase tracking-wider px-4 py-3">
                Certidão
              </th>
              <th className="text-left text-xs font-semibold text-slate-600 uppercase tracking-wider px-4 py-3">
                Status
              </th>
              <th className="text-left text-xs font-semibold text-slate-600 uppercase tracking-wider px-4 py-3">
                Validade
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {certidoes.map((certidao, index) => (
              <CNDTableRow key={index} certidao={certidao} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface CNDTableRowProps {
  certidao: Certidao;
}

function CNDTableRow({ certidao }: CNDTableRowProps) {
  const config = statusConfig[certidao.status];
  const Icon = config.icon;

  // Formatar dias para vencer
  const formatValidade = () => {
    if (certidao.dias_para_vencer === null) return '-';
    if (certidao.dias_para_vencer < 0) {
      return `Venceu há ${Math.abs(certidao.dias_para_vencer)} dias`;
    }
    if (certidao.dias_para_vencer === 0) return 'Vence hoje';
    if (certidao.dias_para_vencer <= 15) {
      return `${certidao.dias_para_vencer} dias (atenção)`;
    }
    return `${certidao.dias_para_vencer} dias`;
  };

  const validadeColor = () => {
    if (certidao.dias_para_vencer === null) return 'text-slate-500';
    if (certidao.dias_para_vencer < 0) return 'text-rose-600';
    if (certidao.dias_para_vencer <= 15) return 'text-amber-600';
    return 'text-slate-600';
  };

  return (
    <tr className="hover:bg-slate-50 transition-colors">
      <td className="px-4 py-3">
        <span className="font-medium text-slate-900">{certidao.tipo}</span>
        {certidao.observacao && (
          <p className="text-xs text-slate-500 mt-0.5">{certidao.observacao}</p>
        )}
      </td>
      <td className="px-4 py-3">
        <span
          className={`
            inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full
            text-sm font-medium
            ${config.bgColor} ${config.textColor}
          `}
        >
          <Icon size={14} className={config.iconColor} />
          {config.label}
        </span>
      </td>
      <td className="px-4 py-3">
        <span className={`text-sm font-medium ${validadeColor()}`}>
          {formatValidade()}
        </span>
      </td>
    </tr>
  );
}

// Versão compacta como lista
interface CNDListProps {
  certidoes: Certidao[];
  className?: string;
}

export function CNDList({ certidoes, className = '' }: CNDListProps) {
  return (
    <ul className={`space-y-2 ${className}`}>
      {certidoes.map((certidao, index) => {
        const config = statusConfig[certidao.status];
        const Icon = config.icon;

        return (
          <li
            key={index}
            className={`
              flex items-center justify-between p-3 rounded-lg
              ${config.bgColor}
            `}
          >
            <div className="flex items-center gap-2">
              <Icon size={18} className={config.iconColor} />
              <span className={`font-medium ${config.textColor}`}>
                {certidao.tipo}
              </span>
            </div>
            <span className={`text-sm ${config.textColor}`}>
              {config.label}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

// Badge resumo de CNDs
interface CNDSummaryBadgeProps {
  certidoes: Certidao[];
  className?: string;
}

export function CNDSummaryBadge({ certidoes, className = '' }: CNDSummaryBadgeProps) {
  const validas = certidoes.filter(c => c.status === 'VALIDA').length;
  const total = certidoes.length;
  const allValid = validas === total;

  return (
    <div
      className={`
        inline-flex items-center gap-2 px-3 py-2 rounded-lg
        ${allValid ? 'bg-emerald-50' : 'bg-amber-50'}
        ${className}
      `}
    >
      {allValid ? (
        <Check size={18} className="text-emerald-600" />
      ) : (
        <AlertTriangle size={18} className="text-amber-600" />
      )}
      <span
        className={`text-sm font-medium ${
          allValid ? 'text-emerald-800' : 'text-amber-800'
        }`}
      >
        {validas}/{total} CNDs válidas
      </span>
    </div>
  );
}
