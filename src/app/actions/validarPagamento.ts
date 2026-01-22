'use server';

import type { PagamentoRequest, PagamentoResponse } from '@/lib/types';
import {
  mockDelay,
  mockPagamentoResponse,
  mockPagamentoAprovado,
} from '@/lib/mock-data';
import { generateProcessId } from '@/lib/utils';

// URL do webhook n8n (mantida oculta no servidor)
const N8N_WEBHOOK_URL = process.env.N8N_PAGAMENTO_WEBHOOK_URL || '';

// Flag para usar mock ou chamada real
const USE_MOCK = process.env.USE_MOCK_API !== 'false';

/**
 * Server Action: Valida documentação para liberação de pagamento
 * Esta função atua como proxy seguro, mantendo a URL do n8n oculta do cliente
 */
export async function validarPagamento(
  request: PagamentoRequest
): Promise<PagamentoResponse> {
  try {
    // Simula delay de rede
    await mockDelay(1500);

    if (USE_MOCK) {
      // Simula validação baseada no checklist
      const checklist = request.documentos_checklist;
      const todosPresentes =
        checklist.nota_fiscal &&
        checklist.orcamento &&
        checklist.termo_recebimento &&
        checklist.mapa_cotacoes &&
        checklist.cnds_validadas;

      if (todosPresentes) {
        return {
          ...mockPagamentoAprovado,
          processo_id: request.processo_id || generateProcessId(),
        };
      }

      // Monta lista de documentos faltantes
      const faltantes: string[] = [];
      if (!checklist.nota_fiscal) faltantes.push('Nota Fiscal');
      if (!checklist.orcamento) faltantes.push('Orçamento');
      if (!checklist.termo_recebimento) faltantes.push('Termo de Recebimento');
      if (!checklist.mapa_cotacoes) faltantes.push('Mapa de Cotações');
      if (!checklist.cnds_validadas) faltantes.push('CNDs Validadas');

      return {
        ...mockPagamentoResponse,
        processo_id: request.processo_id || generateProcessId(),
        pendencias: {
          ...mockPagamentoResponse.pendencias,
          faltantes,
        },
      };
    }

    // Chamada real ao webhook n8n
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`Erro na API: ${response.status}`);
    }

    const data: PagamentoResponse = await response.json();
    return data;
  } catch (error) {
    console.error('Erro ao validar pagamento:', error);

    return {
      success: false,
      processo_id: request.processo_id || generateProcessId(),
      validacao: {
        status_geral: 'PENDENTE',
        pode_pagar: false,
        termo_ok: false,
        valores_ok: false,
        datas_ok: false,
      },
      documentos: [],
      pendencias: {
        faltantes: [],
        criticas: ['Erro no processamento da validação'],
        nao_criticas: [],
      },
      tramitacao: {
        status: 'ERRO',
        proximo_passo: 'Verificar conexão e tentar novamente',
        responsavel: 'Sistema',
      },
      mensagem_correcao: null,
      motivo_bloqueio: 'Erro no processamento',
      recomendacao: 'Entre em contato com o suporte técnico.',
    };
  }
}
