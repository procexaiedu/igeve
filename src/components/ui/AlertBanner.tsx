'use client';

import { AlertTriangle, Info, CheckCircle, XCircle, X } from 'lucide-react';
import { useState } from 'react';

export type AlertVariant = 'info' | 'success' | 'warning' | 'danger';

interface AlertBannerProps {
  variant: AlertVariant;
  title?: string;
  children: React.ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
  className?: string;
}

const variantStyles: Record<AlertVariant, {
  bg: string;
  border: string;
  icon: React.ElementType;
  iconColor: string;
  titleColor: string;
  textColor: string;
}> = {
  info: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    icon: Info,
    iconColor: 'text-blue-600',
    titleColor: 'text-blue-900',
    textColor: 'text-blue-800',
  },
  success: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    icon: CheckCircle,
    iconColor: 'text-emerald-600',
    titleColor: 'text-emerald-900',
    textColor: 'text-emerald-800',
  },
  warning: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    icon: AlertTriangle,
    iconColor: 'text-amber-600',
    titleColor: 'text-amber-900',
    textColor: 'text-amber-800',
  },
  danger: {
    bg: 'bg-rose-50',
    border: 'border-rose-200',
    icon: XCircle,
    iconColor: 'text-rose-600',
    titleColor: 'text-rose-900',
    textColor: 'text-rose-800',
  },
};

export function AlertBanner({
  variant,
  title,
  children,
  dismissible = false,
  onDismiss,
  className = '',
}: AlertBannerProps) {
  const [isVisible, setIsVisible] = useState(true);
  const styles = variantStyles[variant];
  const Icon = styles.icon;

  const handleDismiss = () => {
    setIsVisible(false);
    onDismiss?.();
  };

  if (!isVisible) return null;

  return (
    <div
      className={`
        flex items-start gap-3 p-4 rounded-lg border
        ${styles.bg} ${styles.border}
        animate-fade-in
        ${className}
      `}
      role="alert"
    >
      <Icon className={`flex-shrink-0 mt-0.5 ${styles.iconColor}`} size={20} />
      
      <div className="flex-1 min-w-0">
        {title && (
          <h4 className={`font-semibold mb-1 ${styles.titleColor}`}>
            {title}
          </h4>
        )}
        <div className={`text-sm ${styles.textColor}`}>
          {children}
        </div>
      </div>

      {dismissible && (
        <button
          onClick={handleDismiss}
          className={`
            flex-shrink-0 p-1 rounded-md transition-colors
            hover:bg-black/5 ${styles.iconColor}
          `}
          aria-label="Fechar alerta"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

// Componente simplificado para alertas rápidos
interface QuickAlertProps {
  variant: AlertVariant;
  message: string;
  className?: string;
}

export function QuickAlert({ variant, message, className = '' }: QuickAlertProps) {
  return (
    <AlertBanner variant={variant} className={className}>
      {message}
    </AlertBanner>
  );
}
