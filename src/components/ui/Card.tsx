'use client';

import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddingStyles = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export function Card({
  children,
  className = '',
  hover = false,
  padding = 'md',
}: CardProps) {
  return (
    <div
      className={`
        bg-white rounded-xl border border-slate-200 shadow-sm
        ${paddingStyles[padding]}
        ${hover ? 'transition-all duration-200 hover:shadow-md hover:-translate-y-0.5' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}

interface CardHeaderProps {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
  children?: ReactNode;
}

export function CardHeader({
  title,
  subtitle,
  action,
  icon,
  className = '',
  children,
}: CardHeaderProps) {
  // If children are provided, render them directly
  if (children) {
    return (
      <div className={`px-6 py-4 border-b border-slate-100 ${className}`}>
        {children}
      </div>
    );
  }

  return (
    <div className={`flex items-start justify-between gap-4 ${className}`}>
      <div className="flex items-start gap-3">
        {icon && (
          <div className="flex-shrink-0 p-2 rounded-lg bg-slate-100 text-slate-700">
            {icon}
          </div>
        )}
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
          {subtitle && (
            <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}

interface CardContentProps {
  children: ReactNode;
  className?: string;
}

export function CardContent({ children, className = '' }: CardContentProps) {
  return <div className={`mt-4 ${className}`}>{children}</div>;
}

interface CardFooterProps {
  children: ReactNode;
  className?: string;
  border?: boolean;
}

export function CardFooter({ children, className = '', border = true }: CardFooterProps) {
  return (
    <div
      className={`
        mt-6 pt-4
        ${border ? 'border-t border-slate-100' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}

// Card com gradiente colorido no topo
interface GradientCardProps {
  children: ReactNode;
  gradient: 'primary' | 'accent' | 'success' | 'warning' | 'danger';
  className?: string;
}

const gradientStyles = {
  primary: 'from-slate-900 to-slate-700',
  accent: 'from-blue-600 to-blue-700',
  success: 'from-emerald-500 to-emerald-600',
  warning: 'from-amber-500 to-amber-600',
  danger: 'from-rose-500 to-rose-600',
};

export function GradientCard({ children, gradient, className = '' }: GradientCardProps) {
  return (
    <div className={`rounded-xl overflow-hidden shadow-lg ${className}`}>
      <div className={`h-2 bg-gradient-to-r ${gradientStyles[gradient]}`} />
      <div className="bg-white p-6">{children}</div>
    </div>
  );
}

// Card estatístico com número grande
interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
}

export function StatCard({
  label,
  value,
  subtext,
  icon,
  trend,
  className = '',
}: StatCardProps) {
  return (
    <Card className={className}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{value}</p>
          {subtext && (
            <p className="text-sm text-slate-500 mt-1">{subtext}</p>
          )}
          {trend && (
            <p
              className={`text-sm font-medium mt-2 ${trend.isPositive ? 'text-emerald-600' : 'text-rose-600'
                }`}
            >
              {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
            </p>
          )}
        </div>
        {icon && (
          <div className="p-3 rounded-xl bg-slate-100 text-slate-600">
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
}
