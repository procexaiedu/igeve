import type {
  SolicitacaoResponse,
  CNDResponse,
  PagamentoResponse,
} from './types';

// Mock delay to simulate network latency
export const mockDelay = (ms: number = 1500) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// ============================================================
// Mock: Classificação de Compra
// ============================================================

export const mockSolicitacaoResponse: SolicitacaoResponse = {
  success: true,
  solicitacao_id: 'IGEVE-20260121-001',
  classificacao: {
    modalidade: 'SIMPLIFICADO',
    faixa_valor: '2-10 SM',
    valor_em_sm: 3.29,
  },
  requisitos: {
    minimo_cotacoes: 3,
    tipo_cotacao: 'informal',
    cnds_necessarias: false,
    documentos: ['Mapa de Cotações', 'Justificativa'],
  },
  tramitacao: {
    status: 'AGUARDANDO_COTACOES_INFORMAIS',
    proximo_passo: 'Coletar 3 cotações informais',
    responsavel: 'João (Setor de Pedidos)',
    aprovador: 'Gestão Executiva',
    prazo_estimado: '3-5 dias úteis',
  },
  alertas: {
    alerta: null,
    bypass_aplicado: false,
  },
  recomendacao: 'Iniciar coleta de cotações por email/WhatsApp',
};

export const mockSolicitacaoComAlerta: SolicitacaoResponse = {
  success: true,
  solicitacao_id: 'IGEVE-20260121-002',
  classificacao: {
    modalidade: 'SELETIVO',
    faixa_valor: '10-100 SM',
    valor_em_sm: 45.5,
  },
  requisitos: {
    minimo_cotacoes: 5,
    tipo_cotacao: 'formal',
    cnds_necessarias: true,
    documentos: [
      'Mapa de Cotações Formal',
      'Justificativa Técnica',
      'Parecer Jurídico',
      'CNDs do Fornecedor',
      'Certidão Negativa de Débitos',
    ],
  },
  tramitacao: {
    status: 'AGUARDANDO_COTACOES_FORMAIS',
    proximo_passo: 'Publicar edital de cotação',
    responsavel: 'Maria (Setor de Licitações)',
    aprovador: 'Diretoria Executiva',
    prazo_estimado: '15-20 dias úteis',
  },
  alertas: {
    alerta: 'Compra acima de R$ 50.000 requer aprovação da Diretoria Executiva',
    alerta_especial: 'Verificar disponibilidade orçamentária antes de prosseguir',
    bypass_aplicado: false,
    tipo_excecao: null,
  },
  recomendacao:
    'Esta compra exige processo seletivo formal. Inicie o processo de cotação pública.',
};

export const mockGrandeVulto: SolicitacaoResponse = {
  success: true,
  solicitacao_id: 'IGEVE-20260121-003',
  classificacao: {
    modalidade: 'GRANDE_VULTO',
    faixa_valor: '> 100 SM',
    valor_em_sm: 165.35,
  },
  requisitos: {
    minimo_cotacoes: 5,
    tipo_cotacao: 'formal',
    cnds_necessarias: true,
    documentos: [
      'Edital Completo',
      'Projeto Básico',
      'Planilha Orçamentária',
      'Parecer Técnico',
      'Parecer Jurídico',
      'CNDs Completas',
      'Certidão FGTS',
      'Certidão Trabalhista',
    ],
  },
  tramitacao: {
    status: 'AGUARDANDO_AUTORIZACAO_SUPERIOR',
    proximo_passo: 'Submeter à aprovação do Conselho Deliberativo',
    responsavel: 'Diretoria de Administração',
    aprovador: 'Conselho Deliberativo',
    prazo_estimado: '30-45 dias úteis',
  },
  alertas: {
    alerta: 'ATENÇÃO: Compra de grande vulto requer processo licitatório completo',
    alerta_especial: 'Necessário parecer do Controle Interno antes da publicação',
    bypass_aplicado: false,
    tipo_excecao: null,
  },
  recomendacao:
    'Processo de alta complexidade. Agende reunião com Jurídico e Controle Interno.',
};

// ============================================================
// Mock: Validação de CNDs
// ============================================================

export const mockCNDResponse: CNDResponse = {
  success: true,
  processo_id: 'IGEVE-20260120-001',
  fornecedor: {
    cnpj: '12.345.678/0001-90',
    razao_social: 'Tech Solutions Ltda',
  },
  validacao: {
    status_geral: 'PENDENTE',
    cnpj_validado: true,
    pode_pagar: false,
  },
  certidoes: [
    {
      tipo: 'CND Federal',
      status: 'VALIDA',
      dias_para_vencer: 45,
      observacao: null,
    },
    {
      tipo: 'CND Estadual',
      status: 'VENCIDA',
      dias_para_vencer: -5,
      observacao: 'Venceu em 15/01/2026',
    },
    {
      tipo: 'CND Municipal',
      status: 'NAO_APRESENTADA',
      dias_para_vencer: null,
      observacao: 'Certidão não foi anexada ao processo',
    },
  ],
  pendencias: {
    faltantes: ['CND Municipal'],
    vencidas: ['CND Estadual'],
  },
  alertas: [
    'Fornecedor possui pendências que impedem o pagamento',
    'Solicitar atualização das certidões antes de prosseguir',
  ],
  tramitacao: {
    status: 'CNDS_PENDENTES',
    proximo_passo: 'Solicitar certidões faltantes ao fornecedor',
    responsavel: 'Setor de Compras',
  },
  motivo_bloqueio: 'Certidões pendentes ou vencidas',
  recomendacao:
    'Enviar email ao fornecedor solicitando as certidões faltantes antes de autorizar o pagamento.',
  mensagem_padrao_email:
    'Prezado fornecedor, solicitamos o envio das seguintes certidões pendentes: CND Municipal, CND Estadual (Atualizada). Sem estes documentos, não poderemos prosseguir com o pagamento.',
};

export const mockCNDAprovado: CNDResponse = {
  success: true,
  processo_id: 'IGEVE-20260120-002',
  fornecedor: {
    cnpj: '98.765.432/0001-10',
    razao_social: 'Materiais Educacionais S.A.',
  },
  validacao: {
    status_geral: 'APROVADO',
    cnpj_validado: true,
    pode_pagar: true,
  },
  certidoes: [
    {
      tipo: 'CND Federal',
      status: 'VALIDA',
      dias_para_vencer: 60,
      observacao: null,
    },
    {
      tipo: 'CND Estadual',
      status: 'VALIDA',
      dias_para_vencer: 30,
      observacao: null,
    },
    {
      tipo: 'CND Municipal',
      status: 'VALIDA',
      dias_para_vencer: 15,
      observacao: 'Atenção: vence em breve',
    },
  ],
  pendencias: {
    faltantes: [],
    vencidas: [],
  },
  alertas: [],
  tramitacao: {
    status: 'APROVADO_PARA_PAGAMENTO',
    proximo_passo: 'Encaminhar para setor financeiro',
    responsavel: 'Setor Financeiro',
  },
  motivo_bloqueio: null,
  recomendacao: 'Fornecedor regular. Processo liberado para pagamento.',
};

// ============================================================
// Mock: Validação de Pagamento
// ============================================================

export const mockPagamentoResponse: PagamentoResponse = {
  success: true,
  processo_id: 'IGEVE-20260121-PAG-001',
  validacao: {
    status_geral: 'REPROVADO',
    pode_pagar: false,
    termo_ok: true,
    valores_ok: true,
    datas_ok: false,
  },
  documentos: [
    {
      tipo: 'Nota Fiscal',
      presente: true,
      valido: true,
      observacoes: [],
    },
    {
      tipo: 'Orçamento',
      presente: true,
      valido: false,
      observacoes: ['Falta assinatura do fornecedor'],
    },
    {
      tipo: 'Termo de Recebimento',
      presente: true,
      valido: true,
      observacoes: [],
    },
    {
      tipo: 'Mapa de Cotações',
      presente: false,
      valido: false,
      observacoes: ['Documento não anexado'],
    },
  ],
  pendencias: {
    faltantes: ['Mapa de Cotações'],
    criticas: ['Orçamento sem assinatura', 'Data da NF anterior à proposta'],
    nao_criticas: ['Recomenda-se incluir fotos do recebimento'],
  },
  tramitacao: {
    status: 'PENDENTE_DOCUMENTACAO',
    proximo_passo: 'Solicitar documentos faltantes',
    responsavel: 'Gabriel (Faturamento SP)',
  },
  mensagem_correcao:
    'Solicitamos a regularização dos seguintes itens: assinatura no orçamento, carta de correção da NF e mapa de cotações.',
  motivo_bloqueio: 'Documentação incompleta ou inválida',
  recomendacao:
    'Solicitar assinatura no orçamento e carta de correção da NF. Anexar mapa de cotações.',
};

export const mockPagamentoAprovado: PagamentoResponse = {
  success: true,
  processo_id: 'IGEVE-20260121-PAG-002',
  validacao: {
    status_geral: 'APROVADO',
    pode_pagar: true,
    termo_ok: true,
    valores_ok: true,
    datas_ok: true,
  },
  documentos: [
    {
      tipo: 'Nota Fiscal',
      presente: true,
      valido: true,
      observacoes: [],
    },
    {
      tipo: 'Orçamento',
      presente: true,
      valido: true,
      observacoes: [],
    },
    {
      tipo: 'Termo de Recebimento',
      presente: true,
      valido: true,
      observacoes: [],
    },
    {
      tipo: 'Mapa de Cotações',
      presente: true,
      valido: true,
      observacoes: [],
    },
    {
      tipo: 'CNDs Validadas',
      presente: true,
      valido: true,
      observacoes: [],
    },
  ],
  pendencias: {
    faltantes: [],
    criticas: [],
    nao_criticas: [],
  },
  tramitacao: {
    status: 'LIBERADO_PARA_PAGAMENTO',
    proximo_passo: 'Processar pagamento',
    responsavel: 'Tesouraria',
  },
  mensagem_correcao: null,
  motivo_bloqueio: null,
  recomendacao: 'Todos os documentos validados. Processo liberado para pagamento.',
};
