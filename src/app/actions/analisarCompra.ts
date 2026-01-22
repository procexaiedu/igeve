'use server';

import type { SolicitacaoRequest, SolicitacaoResponse } from '@/lib/types';
import {
  mockDelay,
  mockSolicitacaoResponse,
  mockSolicitacaoComAlerta,
  mockGrandeVulto,
} from '@/lib/mock-data';
import { SALARIO_MINIMO } from '@/lib/types';
import { generateProcessId } from '@/lib/utils';

// URL do webhook n8n (mantida oculta no servidor)
const N8N_WEBHOOK_URL = process.env.N8N_COMPRAS_WEBHOOK_URL || '';

// Flag para usar mock ou chamada real
const USE_MOCK = process.env.USE_MOCK_API !== 'false';

/**
 * Server Action: Analisa uma solicitação de compra
 * Esta função atua como proxy seguro, mantendo a URL do n8n oculta do cliente
 */
export async function analisarCompra(
  request: SolicitacaoRequest
): Promise<SolicitacaoResponse> {
  try {
    // Simula delay de rede
    await mockDelay(1800);

    if (USE_MOCK) {
      // Lógica de mock baseada no conteúdo da mensagem
      const mensagemLower = request.mensagem.toLowerCase();

      // Detecta valores na mensagem para simular diferentes modalidades
      const valorMatch = mensagemLower.match(/(\d+(?:[.,]\d+)?)\s*(?:mil|k|reais|r\$)/i);
      let valorEstimado = 0;

      if (valorMatch) {
        const valorStr = valorMatch[1].replace(',', '.');
        valorEstimado = parseFloat(valorStr);
        if (mensagemLower.includes('mil') || mensagemLower.includes('k')) {
          valorEstimado *= 1000;
        }
      }

      const valorEmSM = valorEstimado / SALARIO_MINIMO;

      // Retorna mock apropriado baseado no valor
      if (valorEmSM > 100) {
        return {
          ...mockGrandeVulto,
          solicitacao_id: generateProcessId(),
          classificacao: {
            ...mockGrandeVulto.classificacao,
            valor_em_sm: Math.round(valorEmSM * 100) / 100,
          },
        };
      } else if (valorEmSM > 10) {
        return {
          ...mockSolicitacaoComAlerta,
          solicitacao_id: generateProcessId(),
          classificacao: {
            ...mockSolicitacaoComAlerta.classificacao,
            valor_em_sm: Math.round(valorEmSM * 100) / 100,
          },
        };
      } else {
        return {
          ...mockSolicitacaoResponse,
          solicitacao_id: generateProcessId(),
          classificacao: {
            ...mockSolicitacaoResponse.classificacao,
            valor_em_sm: valorEmSM > 0 ? Math.round(valorEmSM * 100) / 100 : 3.29,
          },
        };
      }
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

    const data = await response.json();

    // Trata resposta do n8n (geralmente vem em array ou com campo output)
    let finalData: Record<string, unknown> = data as Record<string, unknown>;
    if (Array.isArray(data) && data.length > 0) {
      finalData = data[0];
    }

    if (finalData.output) {
      // Se tiver o campo output (comum no n8n), extrai os dados dele
      const output = finalData.output as Record<string, unknown>;
      const status_fluxo = finalData.status_fluxo as string | undefined;
      const proximo_passo = finalData.proximo_passo as string | undefined;
      const responsavel = finalData.responsavel as string | undefined;
      const mensagem_erro = finalData.mensagem_erro as string | undefined;
      return {
        success: true,
        solicitacao_id: generateProcessId(),
        classificacao: {
          modalidade: output.modalidade as SolicitacaoResponse['classificacao']['modalidade'],
          faixa_valor: output.faixa_valor as string,
          valor_em_sm: output.valor_em_sm as number | null,
        },
        requisitos: {
          minimo_cotacoes: output.minimo_cotacoes as number,
          tipo_cotacao: output.tipo_cotacao as SolicitacaoResponse['requisitos']['tipo_cotacao'],
          cnds_necessarias: output.cnds_necessarias as boolean,
          documentos: (output.documentos_requeridos as string[]) || [],
        },
        tramitacao: {
          status: status_fluxo || 'ANALISADO',
          proximo_passo: proximo_passo || 'Seguir fluxo padrão',
          responsavel: responsavel || 'Setor de Compras',
          aprovador: output.aprovador as string,
        },
        alertas: {
          alerta: (output.alerta as string | null) || mensagem_erro || null,
          bypass_aplicado: (output.bypass_justificado as boolean) || false,
          tipo_excecao: output.tipo_excecao as string | undefined,
        },
        recomendacao: (output.recomendacao as string) || 'Siga as orientações acima.',
      };
    }

    return finalData as unknown as SolicitacaoResponse;
  } catch (error) {
    console.error('Erro ao analisar compra:', error);

    // Retorna resposta de erro estruturada
    return {
      success: false,
      solicitacao_id: generateProcessId(),
      classificacao: {
        modalidade: 'INDEFINIDO',
        faixa_valor: '-',
        valor_em_sm: null,
      },
      requisitos: {
        minimo_cotacoes: 0,
        tipo_cotacao: 'nenhuma',
        cnds_necessarias: false,
        documentos: [],
      },
      tramitacao: {
        status: 'ERRO',
        proximo_passo: 'Verificar conexão e tentar novamente',
        responsavel: 'Sistema',
        aprovador: '-',
        prazo_estimado: '-',
      },
      alertas: {
        alerta: 'Não foi possível processar a solicitação. Tente novamente.',
        bypass_aplicado: false,
      },
      recomendacao: 'Entre em contato com o suporte técnico se o problema persistir.',
    };
  }
}
