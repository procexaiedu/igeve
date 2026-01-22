'use client';

import { Check, Clock, Circle } from 'lucide-react';

export type TimelineItemStatus = 'completed' | 'current' | 'pending';

export interface TimelineItem {
  id: string;
  title: string;
  description?: string;
  status: TimelineItemStatus;
  timestamp?: string;
  responsavel?: string;
}

interface TimelineProps {
  items: TimelineItem[];
  className?: string;
}

const statusStyles: Record<TimelineItemStatus, {
  dot: string;
  line: string;
  icon: React.ElementType;
  title: string;
  description: string;
}> = {
  completed: {
    dot: 'bg-emerald-600 text-white',
    line: 'bg-emerald-600',
    icon: Check,
    title: 'text-slate-900',
    description: 'text-slate-600',
  },
  current: {
    dot: 'bg-blue-600 text-white ring-4 ring-blue-100',
    line: 'bg-slate-200',
    icon: Clock,
    title: 'text-blue-900 font-semibold',
    description: 'text-slate-700',
  },
  pending: {
    dot: 'bg-slate-200 text-slate-400',
    line: 'bg-slate-200',
    icon: Circle,
    title: 'text-slate-500',
    description: 'text-slate-400',
  },
};

export function Timeline({ items, className = '' }: TimelineProps) {
  return (
    <div className={`relative ${className}`}>
      {items.map((item, index) => {
        const styles = statusStyles[item.status];
        const Icon = styles.icon;
        const isLast = index === items.length - 1;

        return (
          <div key={item.id} className="relative flex gap-4 pb-8 last:pb-0">
            {/* Linha vertical */}
            {!isLast && (
              <div
                className={`
                  absolute left-[15px] top-8 w-0.5 h-[calc(100%-24px)]
                  ${styles.line}
                `}
              />
            )}

            {/* Dot/Ícone */}
            <div
              className={`
                relative z-10 flex items-center justify-center
                w-8 h-8 rounded-full flex-shrink-0
                ${styles.dot}
                transition-all duration-200
              `}
            >
              <Icon size={16} />
            </div>

            {/* Conteúdo */}
            <div className="flex-1 min-w-0 pt-1">
              <h4 className={`text-sm ${styles.title}`}>
                {item.title}
              </h4>
              
              {item.description && (
                <p className={`text-sm mt-0.5 ${styles.description}`}>
                  {item.description}
                </p>
              )}

              {(item.timestamp || item.responsavel) && (
                <div className="flex flex-wrap gap-2 mt-2 text-xs text-slate-500">
                  {item.responsavel && (
                    <span className="inline-flex items-center gap-1">
                      <span className="font-medium">Responsável:</span>
                      {item.responsavel}
                    </span>
                  )}
                  {item.timestamp && (
                    <span>• {item.timestamp}</span>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Timeline horizontal para visualização compacta
interface HorizontalTimelineProps {
  items: Array<{ label: string; status: TimelineItemStatus }>;
  className?: string;
}

export function HorizontalTimeline({ items, className = '' }: HorizontalTimelineProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {items.map((item, index) => {
        const isCompleted = item.status === 'completed';
        const isCurrent = item.status === 'current';
        const isLast = index === items.length - 1;

        return (
          <div key={index} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`
                  w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium
                  ${isCompleted ? 'bg-emerald-600 text-white' : ''}
                  ${isCurrent ? 'bg-blue-600 text-white ring-2 ring-blue-200' : ''}
                  ${!isCompleted && !isCurrent ? 'bg-slate-200 text-slate-500' : ''}
                `}
              >
                {isCompleted ? <Check size={14} /> : index + 1}
              </div>
              <span
                className={`
                  text-xs mt-1 whitespace-nowrap
                  ${isCurrent ? 'font-medium text-blue-700' : 'text-slate-500'}
                `}
              >
                {item.label}
              </span>
            </div>
            
            {!isLast && (
              <div
                className={`
                  w-8 h-0.5 mx-1
                  ${isCompleted ? 'bg-emerald-600' : 'bg-slate-200'}
                `}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
