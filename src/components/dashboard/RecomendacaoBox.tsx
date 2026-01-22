'use client';

import { Lightbulb, Copy, Check } from 'lucide-react';
import { useState } from 'react';

interface RecomendacaoBoxProps {
  recomendacao: string;
  titulo?: string;
  copiavel?: boolean;
  className?: string;
}

export function RecomendacaoBox({
  recomendacao,
  titulo = 'Recomendação',
  copiavel = false,
  className = '',
}: RecomendacaoBoxProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(recomendacao);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Erro ao copiar:', err);
    }
  };

  return (
    <div
      className={`
        relative p-5 rounded-xl
        bg-gradient-to-br from-slate-50 to-slate-100
        border border-slate-200
        ${className}
      `}
    >
      {/* Ícone decorativo */}
      <div className="absolute -top-3 -left-3">
        <div className="p-2 bg-amber-400 rounded-lg shadow-lg">
          <Lightbulb size={20} className="text-white" />
        </div>
      </div>

      {/* Conteúdo */}
      <div className="ml-4">
        <h4 className="text-sm font-semibold text-slate-600 uppercase tracking-wider mb-2">
          {titulo}
        </h4>
        <p className="text-slate-800 leading-relaxed">
          {recomendacao}
        </p>
      </div>

      {/* Botão copiar */}
      {copiavel && (
        <button
          onClick={handleCopy}
          className={`
            absolute top-3 right-3 p-2 rounded-lg transition-all duration-200
            ${copied
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-white text-slate-500 hover:bg-slate-200 hover:text-slate-700'
            }
          `}
          title={copied ? 'Copiado!' : 'Copiar texto'}
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </button>
      )}
    </div>
  );
}

// Box de mensagem para fornecedor (email)
interface MensagemFornecedorBoxProps {
  mensagem: string;
  className?: string;
}

export function MensagemFornecedorBox({ mensagem, className = '' }: MensagemFornecedorBoxProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(mensagem);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Erro ao copiar:', err);
    }
  };

  return (
    <div
      className={`
        p-4 rounded-xl bg-slate-50 border border-slate-200
        ${className}
      `}
    >
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-semibold text-slate-700">
          Mensagem para o Fornecedor
        </h4>
        <button
          onClick={handleCopy}
          className={`
            inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg
            text-sm font-medium transition-all duration-200
            ${copied
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }
          `}
        >
          {copied ? (
            <>
              <Check size={14} />
              Copiado!
            </>
          ) : (
            <>
              <Copy size={14} />
              Copiar
            </>
          )}
        </button>
      </div>
      
      <div className="p-3 bg-white rounded-lg border border-slate-200">
        <p className="text-sm text-slate-700 whitespace-pre-wrap">
          {mensagem}
        </p>
      </div>
    </div>
  );
}

// Box de alerta/motivo de bloqueio
interface MotivoBloqueioBoxProps {
  motivo: string;
  className?: string;
}

export function MotivoBloqueioBox({ motivo, className = '' }: MotivoBloqueioBoxProps) {
  return (
    <div
      className={`
        p-4 rounded-xl bg-rose-50 border border-rose-200
        ${className}
      `}
    >
      <div className="flex items-start gap-3">
        <div className="p-2 bg-rose-100 rounded-lg">
          <svg
            className="w-5 h-5 text-rose-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-rose-800 mb-1">
            Motivo do Bloqueio
          </h4>
          <p className="text-sm text-rose-700">
            {motivo}
          </p>
        </div>
      </div>
    </div>
  );
}

// Lista de pendências
interface PendenciasListProps {
  pendencias: {
    faltantes?: string[];
    criticas?: string[];
    nao_criticas?: string[];
    vencidas?: string[];
  };
  className?: string;
}

export function PendenciasList({ pendencias, className = '' }: PendenciasListProps) {
  const { faltantes = [], criticas = [], nao_criticas = [], vencidas = [] } = pendencias;
  
  const temPendencias = faltantes.length > 0 || criticas.length > 0 || vencidas.length > 0;
  const temAvisos = nao_criticas.length > 0;

  if (!temPendencias && !temAvisos) {
    return (
      <div className={`p-4 rounded-xl bg-emerald-50 border border-emerald-200 ${className}`}>
        <p className="text-sm text-emerald-700 font-medium">
          Nenhuma pendência encontrada
        </p>
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Pendências críticas */}
      {(faltantes.length > 0 || criticas.length > 0 || vencidas.length > 0) && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200">
          <h4 className="text-sm font-semibold text-rose-800 mb-3">
            Pendências que impedem continuidade
          </h4>
          <ul className="space-y-2">
            {faltantes.map((item, i) => (
              <li key={`f-${i}`} className="flex items-start gap-2 text-sm text-rose-700">
                <span className="text-rose-500">•</span>
                Faltante: {item}
              </li>
            ))}
            {criticas.map((item, i) => (
              <li key={`c-${i}`} className="flex items-start gap-2 text-sm text-rose-700">
                <span className="text-rose-500">•</span>
                {item}
              </li>
            ))}
            {vencidas.map((item, i) => (
              <li key={`v-${i}`} className="flex items-start gap-2 text-sm text-rose-700">
                <span className="text-rose-500">•</span>
                Vencida: {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Avisos não críticos */}
      {nao_criticas.length > 0 && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
          <h4 className="text-sm font-semibold text-amber-800 mb-3">
            Recomendações (não impeditivas)
          </h4>
          <ul className="space-y-2">
            {nao_criticas.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-amber-700">
                <span className="text-amber-500">•</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
