'use client';

import { CheckCircle, AlertTriangle, XCircle, Clock, HelpCircle } from 'lucide-react';

export type StatusVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'pending';

interface StatusBadgeProps {
  variant: StatusVariant;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  className?: string;
}

const variantStyles: Record<StatusVariant, { bg: string; text: string; icon: React.ElementType }> = {
  success: {
    bg: 'bg-emerald-100',
    text: 'text-emerald-800',
    icon: CheckCircle,
  },
  warning: {
    bg: 'bg-amber-100',
    text: 'text-amber-800',
    icon: AlertTriangle,
  },
  danger: {
    bg: 'bg-rose-100',
    text: 'text-rose-800',
    icon: XCircle,
  },
  info: {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    icon: HelpCircle,
  },
  neutral: {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    icon: HelpCircle,
  },
  pending: {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    icon: Clock,
  },
};

const sizeStyles = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
  lg: 'px-4 py-1.5 text-base',
};

const iconSizes = {
  sm: 12,
  md: 14,
  lg: 16,
};

export function StatusBadge({
  variant,
  children,
  size = 'md',
  showIcon = true,
  className = '',
}: StatusBadgeProps) {
  const styles = variantStyles[variant];
  const Icon = styles.icon;

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 rounded-full font-medium
        ${styles.bg} ${styles.text}
        ${sizeStyles[size]}
        ${className}
      `}
    >
      {showIcon && <Icon size={iconSizes[size]} />}
      {children}
    </span>
  );
}

// Status específicos para o IGEVE
export type StatusGeral = 'APROVADO' | 'REPROVADO' | 'PENDENTE';

const statusMapping: Record<StatusGeral, StatusVariant> = {
  APROVADO: 'success',
  REPROVADO: 'danger',
  PENDENTE: 'warning',
};

const statusLabels: Record<StatusGeral, string> = {
  APROVADO: 'Aprovado',
  REPROVADO: 'Reprovado',
  PENDENTE: 'Pendente',
};

interface StatusGeralBadgeProps {
  status: StatusGeral;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function StatusGeralBadge({ status, size = 'md', className = '' }: StatusGeralBadgeProps) {
  return (
    <StatusBadge variant={statusMapping[status]} size={size} className={className}>
      {statusLabels[status]}
    </StatusBadge>
  );
}
