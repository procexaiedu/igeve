'use server';

import type { CNDRequest, CNDResponse } from '@/lib/types';
import { mockDelay, mockCNDResponse, mockCNDAprovado } from '@/lib/mock-data';
import { generateProcessId } from '@/lib/utils';

// URL do webhook n8n (mantida oculta no servidor)
const N8N_WEBHOOK_URL = process.env.N8N_CND_WEBHOOK_URL || '';

// Flag para usar mock ou chamada real
const USE_MOCK = process.env.USE_MOCK_API !== 'false';

/**
 * Server Action: Valida CNDs de um fornecedor
 * Esta função atua como proxy seguro, mantendo a URL do n8n oculta do cliente
 */
export async function validarCND(request: CNDRequest): Promise<CNDResponse> {
  try {
    // Simula delay de rede
    await mockDelay(2000);

    if (USE_MOCK) {
      // Simula validação baseada nas certidões enviadas
      const certidoesValidas = request.certidoes.filter((c) => {
        const hoje = new Date();
        const validade = new Date(c.data_validade);
        return validade > hoje && c.status === 'VALIDA';
      });

      const todasValidas = certidoesValidas.length === request.certidoes.length;

      if (todasValidas && request.certidoes.length >= 3) {
        return {
          ...mockCNDAprovado,
          processo_id: generateProcessId(),
          fornecedor: {
            cnpj: request.cnpj_fornecedor,
            razao_social: request.razao_social,
          },
        };
      }

      return {
        ...mockCNDResponse,
        processo_id: generateProcessId(),
        fornecedor: {
          cnpj: request.cnpj_fornecedor,
          razao_social: request.razao_social,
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

    const data: CNDResponse = await response.json();
    return data;
  } catch (error) {
    console.error('Erro ao validar CNDs:', error);

    return {
      success: false,
      processo_id: generateProcessId(),
      fornecedor: {
        cnpj: request.cnpj_fornecedor,
        razao_social: request.razao_social,
      },
      validacao: {
        status_geral: 'PENDENTE',
        cnpj_validado: false,
        pode_pagar: false,
      },
      certidoes: [],
      pendencias: {
        faltantes: [],
        vencidas: [],
      },
      alertas: ['Erro ao processar validação. Tente novamente.'],
      tramitacao: {
        status: 'ERRO',
        proximo_passo: 'Verificar conexão e tentar novamente',
        responsavel: 'Sistema',
      },
      motivo_bloqueio: 'Erro no processamento',
      recomendacao: 'Entre em contato com o suporte técnico.',
    };
  }
}
