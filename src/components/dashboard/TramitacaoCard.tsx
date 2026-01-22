'use client';

import { ArrowRight, User, Calendar, Clock, CheckCircle } from 'lucide-react';
import type { Tramitacao } from '@/lib/types';
import { Card } from '../ui/Card';

interface TramitacaoCardProps {
  tramitacao: Tramitacao;
  className?: string;
}

export function TramitacaoCard({ tramitacao, className = '' }: TramitacaoCardProps) {
  const { status, proximo_passo, responsavel, aprovador, prazo_estimado } = tramitacao;

  return (
    <Card className={className}>
      {/* Status atual */}
      <div className="flex items-center gap-2 mb-4">
        <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
        <span className="text-sm font-medium text-slate-500 uppercase tracking-wider">
          Status Atual
        </span>
      </div>
      
      <p className="text-lg font-semibold text-slate-900 mb-4">
        {formatStatus(status)}
      </p>

      {/* Próximo passo */}
      <div className="p-4 bg-blue-50 rounded-lg border border-blue-100 mb-4">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <ArrowRight size={20} className="text-blue-700" />
          </div>
          <div>
            <p className="text-xs font-medium text-blue-600 uppercase tracking-wider">
              Próximo Passo
            </p>
            <p className="text-sm font-medium text-blue-900 mt-1">
              {proximo_passo}
            </p>
          </div>
        </div>
      </div>

      {/* Informações adicionais */}
      <div className="grid grid-cols-2 gap-4">
        {/* Responsável */}
        <div className="flex items-start gap-2">
          <User size={18} className="text-slate-400 mt-0.5" />
          <div>
            <p className="text-xs text-slate-500">Responsável</p>
            <p className="text-sm font-medium text-slate-700">{responsavel}</p>
          </div>
        </div>

        {/* Aprovador */}
        {aprovador && (
          <div className="flex items-start gap-2">
            <CheckCircle size={18} className="text-slate-400 mt-0.5" />
            <div>
              <p className="text-xs text-slate-500">Aprovador</p>
              <p className="text-sm font-medium text-slate-700">{aprovador}</p>
            </div>
          </div>
        )}

        {/* Prazo */}
        {prazo_estimado && (
          <div className="flex items-start gap-2">
            <Calendar size={18} className="text-slate-400 mt-0.5" />
            <div>
              <p className="text-xs text-slate-500">Prazo Estimado</p>
              <p className="text-sm font-medium text-slate-700">{prazo_estimado}</p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

// Versão compacta inline
interface TramitacaoInlineProps {
  tramitacao: Tramitacao;
  className?: string;
}

export function TramitacaoInline({ tramitacao, className = '' }: TramitacaoInlineProps) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <div className="flex items-center gap-2">
        <Clock size={16} className="text-slate-400" />
        <span className="text-sm text-slate-600">
          {formatStatus(tramitacao.status)}
        </span>
      </div>
      <ArrowRight size={16} className="text-slate-300" />
      <span className="text-sm font-medium text-blue-600">
        {tramitacao.proximo_passo}
      </span>
    </div>
  );
}

// Timeline de tramitação
interface TramitacaoTimelineProps {
  etapas: Array<{
    label: string;
    status: 'completed' | 'current' | 'pending';
    responsavel?: string;
  }>;
  className?: string;
}

export function TramitacaoTimeline({ etapas, className = '' }: TramitacaoTimelineProps) {
  return (
    <div className={`${className}`}>
      {etapas.map((etapa, index) => {
        const isLast = index === etapas.length - 1;
        
        return (
          <div key={index} className="flex gap-4">
            {/* Linha e ponto */}
            <div className="flex flex-col items-center">
              <div
                className={`
                  w-4 h-4 rounded-full flex-shrink-0
                  ${etapa.status === 'completed' ? 'bg-emerald-500' : ''}
                  ${etapa.status === 'current' ? 'bg-blue-500 ring-4 ring-blue-100' : ''}
                  ${etapa.status === 'pending' ? 'bg-slate-200' : ''}
                `}
              />
              {!isLast && (
                <div
                  className={`
                    w-0.5 h-full min-h-[24px]
                    ${etapa.status === 'completed' ? 'bg-emerald-500' : 'bg-slate-200'}
                  `}
                />
              )}
            </div>

            {/* Conteúdo */}
            <div className="pb-6">
              <p
                className={`
                  text-sm font-medium
                  ${etapa.status === 'completed' ? 'text-slate-500' : ''}
                  ${etapa.status === 'current' ? 'text-blue-700' : ''}
                  ${etapa.status === 'pending' ? 'text-slate-400' : ''}
                `}
              >
                {etapa.label}
              </p>
              {etapa.responsavel && (
                <p className="text-xs text-slate-400 mt-0.5">
                  {etapa.responsavel}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Helper para formatar status
function formatStatus(status: string): string {
  return status
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
