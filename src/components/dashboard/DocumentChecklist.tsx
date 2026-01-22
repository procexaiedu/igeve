'use client';

import { Check, X, AlertCircle, FileText } from 'lucide-react';

export interface DocumentItem {
  id: string;
  nome: string;
  presente: boolean;
  valido?: boolean;
  observacao?: string;
  obrigatorio?: boolean;
}

interface DocumentChecklistProps {
  documentos: DocumentItem[];
  title?: string;
  className?: string;
}

export function DocumentChecklist({
  documentos,
  title = 'Documentos Necessários',
  className = '',
}: DocumentChecklistProps) {
  const completos = documentos.filter(d => d.presente && d.valido !== false).length;
  const total = documentos.length;
  const progresso = total > 0 ? (completos / total) * 100 : 0;

  return (
    <div className={`${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
        <span className="text-sm font-medium text-slate-500">
          {completos}/{total} completos
        </span>
      </div>

      {/* Barra de progresso */}
      <div className="h-2 bg-slate-100 rounded-full mb-4 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            progresso === 100
              ? 'bg-emerald-500'
              : progresso >= 50
              ? 'bg-blue-500'
              : 'bg-amber-500'
          }`}
          style={{ width: `${progresso}%` }}
        />
      </div>

      {/* Lista de documentos */}
      <ul className="space-y-2">
        {documentos.map((doc) => (
          <DocumentChecklistItem key={doc.id} documento={doc} />
        ))}
      </ul>
    </div>
  );
}

interface DocumentChecklistItemProps {
  documento: DocumentItem;
}

function DocumentChecklistItem({ documento }: DocumentChecklistItemProps) {
  const { nome, presente, valido, observacao, obrigatorio } = documento;

  // Determinar estado visual
  const isComplete = presente && valido !== false;
  const hasIssue = presente && valido === false;
  const isMissing = !presente;

  return (
    <li
      className={`
        flex items-start gap-3 p-3 rounded-lg transition-colors
        ${isComplete ? 'bg-emerald-50' : ''}
        ${hasIssue ? 'bg-amber-50' : ''}
        ${isMissing ? 'bg-slate-50' : ''}
      `}
    >
      {/* Ícone de status */}
      <div
        className={`
          flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center
          ${isComplete ? 'bg-emerald-500 text-white' : ''}
          ${hasIssue ? 'bg-amber-500 text-white' : ''}
          ${isMissing ? 'bg-slate-300 text-white' : ''}
        `}
      >
        {isComplete && <Check size={14} />}
        {hasIssue && <AlertCircle size={14} />}
        {isMissing && <X size={14} />}
      </div>

      {/* Conteúdo */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className={`
              font-medium
              ${isComplete ? 'text-emerald-800' : ''}
              ${hasIssue ? 'text-amber-800' : ''}
              ${isMissing ? 'text-slate-600' : ''}
            `}
          >
            {nome}
          </span>
          {obrigatorio && (
            <span className="text-xs bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded">
              Obrigatório
            </span>
          )}
        </div>
        
        {observacao && (
          <p
            className={`
              text-sm mt-0.5
              ${hasIssue ? 'text-amber-700' : 'text-slate-500'}
            `}
          >
            {observacao}
          </p>
        )}
      </div>
    </li>
  );
}

// Checklist interativo (para formulários)
interface InteractiveChecklistProps {
  items: Array<{
    id: string;
    label: string;
    description?: string;
  }>;
  checked: Record<string, boolean>;
  onChange: (id: string, checked: boolean) => void;
  className?: string;
}

export function InteractiveChecklist({
  items,
  checked,
  onChange,
  className = '',
}: InteractiveChecklistProps) {
  return (
    <div className={`space-y-2 ${className}`}>
      {items.map((item) => (
        <label
          key={item.id}
          className={`
            flex items-start gap-3 p-4 rounded-lg border-2 cursor-pointer
            transition-all duration-150
            ${checked[item.id]
              ? 'bg-emerald-50 border-emerald-300'
              : 'bg-white border-slate-200 hover:border-slate-300'
            }
          `}
        >
          <input
            type="checkbox"
            checked={checked[item.id] || false}
            onChange={(e) => onChange(item.id, e.target.checked)}
            className="mt-0.5 h-5 w-5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
          />
          <div>
            <span
              className={`
                font-medium
                ${checked[item.id] ? 'text-emerald-800' : 'text-slate-700'}
              `}
            >
              {item.label}
            </span>
            {item.description && (
              <p className="text-sm text-slate-500 mt-0.5">{item.description}</p>
            )}
          </div>
        </label>
      ))}
    </div>
  );
}

// Lista simples de requisitos
interface RequirementListProps {
  items: string[];
  title?: string;
  className?: string;
}

export function RequirementList({ items, title, className = '' }: RequirementListProps) {
  if (items.length === 0) return null;

  return (
    <div className={className}>
      {title && (
        <h4 className="text-sm font-semibold text-slate-700 mb-2">{title}</h4>
      )}
      <ul className="space-y-1.5">
        {items.map((item, index) => (
          <li key={index} className="flex items-start gap-2 text-sm text-slate-600">
            <FileText size={16} className="flex-shrink-0 mt-0.5 text-slate-400" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
