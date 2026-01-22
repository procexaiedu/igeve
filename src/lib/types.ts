// ============================================================
// IGEVE Portal de Compras - TypeScript Interfaces
// Instituto de Gestão e Valorização da Educação
// ============================================================

// Salário Mínimo Base (2026)
export const SALARIO_MINIMO = 1518.00;

// ============================================================
// Módulo 1: Classificador de Compras
// ============================================================

export type Modalidade =
  | 'PEQUENO_VALOR'
  | 'SIMPLIFICADO'
  | 'SELETIVO'
  | 'GRANDE_VULTO'
  | 'INDEFINIDO';

export type TipoCotacao = 'nenhuma' | 'informal' | 'formal';

export interface Classificacao {
  modalidade: Modalidade;
  faixa_valor: string;
  valor_em_sm: number | null;
}

export interface Requisitos {
  minimo_cotacoes: number;
  tipo_cotacao: TipoCotacao;
  cnds_necessarias: boolean;
  documentos: string[];
}

export interface Tramitacao {
  status: string;
  proximo_passo: string;
  responsavel: string;
  aprovador?: string;
  prazo_estimado?: string;
}

export interface Alertas {
  alerta: string | null;
  alerta_especial?: string | null;
  bypass_aplicado: boolean;
  tipo_excecao?: string | null;
}

export interface SolicitacaoRequest {
  mensagem: string;
}

export interface SolicitacaoResponse {
  success: boolean;
  solicitacao_id: string;
  classificacao: Classificacao;
  requisitos: Requisitos;
  tramitacao: Tramitacao;
  alertas: Alertas;
  recomendacao: string;
}

// ============================================================
// Módulo 2: Validador de CNDs
// ============================================================

export type StatusCND = 'VALIDA' | 'VENCIDA' | 'CNPJ_DIVERGENTE' | 'NAO_APRESENTADA';
export type StatusGeral = 'APROVADO' | 'REPROVADO' | 'PENDENTE';

export interface Fornecedor {
  cnpj: string;
  razao_social: string;
}

export interface Certidao {
  tipo: string;
  status: StatusCND;
  dias_para_vencer: number | null;
  observacao: string | null;
}

export interface CertidaoInput {
  tipo: string;
  data_emissao: string;
  data_validade: string;
  status: StatusCND;
}

export interface ValidacaoCND {
  status_geral: StatusGeral;
  cnpj_validado: boolean;
  pode_pagar: boolean;
}

export interface PendenciasCND {
  faltantes: string[];
  vencidas: string[];
}

export interface CNDRequest {
  cnpj_fornecedor: string;
  razao_social: string;
  valor_nota_fiscal: number;
  data_nota_fiscal: string;
  certidoes: CertidaoInput[];
}

export interface CNDResponse {
  success: boolean;
  processo_id: string;
  fornecedor: Fornecedor;
  validacao: ValidacaoCND;
  certidoes: Certidao[];
  pendencias: PendenciasCND;
  alertas: string[];
  tramitacao: Tramitacao;
  motivo_bloqueio: string | null;
  recomendacao: string;
  mensagem_padrao_email?: string;
}

// ============================================================
// Módulo 3: Validador de Pagamento
// ============================================================

export interface ValidacaoPagamento {
  status_geral: StatusGeral;
  pode_pagar: boolean;
  termo_ok: boolean;
  valores_ok: boolean;
  datas_ok: boolean;
}

export interface DocumentoPagamento {
  tipo: string;
  presente: boolean;
  valido: boolean;
  observacoes: string[];
}

export interface PendenciasPagamento {
  faltantes: string[];
  criticas: string[];
  nao_criticas: string[];
}

export interface PagamentoRequest {
  processo_id: string;
  termo_referencia: string;
  unidade: string;
  valor_total: number;
  documentos_checklist: {
    nota_fiscal: boolean;
    orcamento: boolean;
    termo_recebimento: boolean;
    mapa_cotacoes: boolean;
    cnds_validadas: boolean;
  };
}

export interface PagamentoResponse {
  success: boolean;
  processo_id: string;
  validacao: ValidacaoPagamento;
  documentos: DocumentoPagamento[];
  pendencias: PendenciasPagamento;
  tramitacao: Tramitacao;
  mensagem_correcao: string | null;
  motivo_bloqueio: string | null;
  recomendacao: string;
}

// ============================================================
// Utility Types
// ============================================================

export interface ModalidadeConfig {
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: string;
  faixaSM: string;
  faixaValor: string;
}

export const MODALIDADES_CONFIG: Record<Modalidade, ModalidadeConfig> = {
  PEQUENO_VALOR: {
    label: 'Pequeno Valor',
    color: 'text-emerald-700',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    icon: 'check-circle',
    faixaSM: '< 2 SM',
    faixaValor: 'Até R$ 3.036,00',
  },
  SIMPLIFICADO: {
    label: 'Simplificado',
    color: 'text-blue-700',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    icon: 'file-text',
    faixaSM: '2 - 10 SM',
    faixaValor: 'R$ 3.036,01 - R$ 15.180,00',
  },
  SELETIVO: {
    label: 'Seletivo',
    color: 'text-amber-700',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    icon: 'alert-triangle',
    faixaSM: '10 - 100 SM',
    faixaValor: 'R$ 15.180,01 - R$ 151.800,00',
  },
  GRANDE_VULTO: {
    label: 'Grande Vulto',
    color: 'text-rose-700',
    bgColor: 'bg-rose-50',
    borderColor: 'border-rose-200',
    icon: 'alert-octagon',
    faixaSM: '> 100 SM',
    faixaValor: 'Acima de R$ 151.800,00',
  },
  INDEFINIDO: {
    label: 'Indefinido',
    color: 'text-slate-700',
    bgColor: 'bg-slate-50',
    borderColor: 'border-slate-200',
    icon: 'help-circle',
    faixaSM: '-',
    faixaValor: '-',
  },
};

export const STATUS_CONFIG: Record<StatusGeral, { label: string; color: string; bgColor: string }> = {
  APROVADO: {
    label: 'Aprovado',
    color: 'text-emerald-700',
    bgColor: 'bg-emerald-50',
  },
  PENDENTE: {
    label: 'Pendente',
    color: 'text-amber-700',
    bgColor: 'bg-amber-50',
  },
  REPROVADO: {
    label: 'Reprovado',
    color: 'text-rose-700',
    bgColor: 'bg-rose-50',
  },
};
