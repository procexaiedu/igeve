'use server';

// ============================================================
// IGEVE - Server Action: Comparar Cotações
// Integra com o Agente de Inteligência de Mercado v1.0
// ============================================================

import { mockDelay } from '@/lib/mock-data';

const N8N_WEBHOOK_URL = process.env.N8N_COMPARE_QUOTES_WEBHOOK_URL || '';
const USE_MOCK = process.env.USE_MOCK_API !== 'false';

// Types
export interface QuoteItemInput {
    descricao: string;
    quantidade: number;
    valor_unitario: number;
    valor_total: number;
}

export interface QuoteInput {
    fornecedor: string;
    itens: QuoteItemInput[];
    frete: number;
    prazo_entrega: string;
    condicao_pagamento: string;
}

export interface CompareQuotesRequest {
    pedido_id: string;
    quotes: QuoteInput[];
}

export interface FornecedorTotal {
    fornecedor: string;
    subtotal_produtos: number;
    frete: number;
    total_geral: number;
    prazo_entrega: string;
    condicao_pagamento: string;
    score_geral: number;
}

export interface RankingItem {
    posicao: number;
    fornecedor: string;
    score: number;
    justificativa: string;
}

export interface CompareQuotesResponse {
    success: boolean;
    tipo_analise: string;
    resultado: {
        mapa_cotacao: {
            pedido_id: string;
            data_geracao: string;
            total_fornecedores: number;
            total_itens: number;
        };
        comparativo_itens: {
            item: string;
            precos_por_fornecedor: Record<string, { unitario: number; total: number }>;
            menor_preco: { fornecedor: string; valor: number };
            maior_preco: { fornecedor: string; valor: number };
            variacao_percentual: number;
            recomendacao: string;
        }[];
        totais_por_fornecedor: FornecedorTotal[];
        ranking_final: RankingItem[];
        recomendacao_compra: {
            fornecedor_recomendado: string;
            economia_vs_mais_caro: number;
            economia_percentual: number;
            justificativa: string;
            ressalvas: string[];
        };
        alertas: string[];
    };
    acoes_sugeridas: string[];
    metadata: {
        gerado_em: string;
        processado_por: string;
    };
}

// Generate mock comparison
function generateMockComparison(request: CompareQuotesRequest): CompareQuotesResponse {
    const { quotes, pedido_id } = request;

    // Calculate totals for each supplier
    const totaisPorFornecedor: FornecedorTotal[] = quotes.map((quote) => {
        const subtotal = quote.itens.reduce((sum, item) => sum + item.valor_total, 0);
        const total = subtotal + quote.frete;

        // Calculate score based on price, delivery time, and payment terms
        let score = 100;
        const avgTotal = quotes.reduce((sum, q) => sum + q.itens.reduce((s, i) => s + i.valor_total, 0) + q.frete, 0) / quotes.length;

        // Price factor (lower is better)
        if (total < avgTotal) score += 10;
        if (total > avgTotal) score -= 10;

        // Delivery factor
        const deliveryDays = parseInt(quote.prazo_entrega) || 7;
        if (deliveryDays <= 3) score += 5;
        if (deliveryDays >= 10) score -= 5;

        // Payment terms factor
        if (quote.condicao_pagamento.includes('30') || quote.condicao_pagamento.includes('28')) score += 5;
        if (quote.condicao_pagamento.toLowerCase().includes('vista')) score -= 5;

        return {
            fornecedor: quote.fornecedor,
            subtotal_produtos: subtotal,
            frete: quote.frete,
            total_geral: total,
            prazo_entrega: quote.prazo_entrega,
            condicao_pagamento: quote.condicao_pagamento,
            score_geral: Math.min(100, Math.max(0, score)),
        };
    });

    // Sort by score to create ranking
    const sortedByScore = [...totaisPorFornecedor].sort((a, b) => b.score_geral - a.score_geral);
    const ranking: RankingItem[] = sortedByScore.map((f, index) => ({
        posicao: index + 1,
        fornecedor: f.fornecedor,
        score: f.score_geral,
        justificativa: index === 0
            ? 'Melhor custo-benefício geral'
            : index === 1
                ? 'Boa alternativa com condições competitivas'
                : 'Considerar apenas se outros não tiverem estoque',
    }));

    // Find best and worst prices
    const sortedByPrice = [...totaisPorFornecedor].sort((a, b) => a.total_geral - b.total_geral);
    const cheapest = sortedByPrice[0];
    const mostExpensive = sortedByPrice[sortedByPrice.length - 1];
    const economia = mostExpensive.total_geral - cheapest.total_geral;
    const economiaPercent = (economia / mostExpensive.total_geral) * 100;

    // Build item comparison
    const allItems = new Set<string>();
    quotes.forEach(q => q.itens.forEach(i => allItems.add(i.descricao)));

    const comparativoItens = Array.from(allItems).map(itemDesc => {
        const precosPorFornecedor: Record<string, { unitario: number; total: number }> = {};
        let minPrice = Infinity;
        let maxPrice = 0;
        let minFornecedor = '';
        let maxFornecedor = '';

        quotes.forEach(quote => {
            const item = quote.itens.find(i => i.descricao === itemDesc);
            if (item) {
                precosPorFornecedor[quote.fornecedor] = {
                    unitario: item.valor_unitario,
                    total: item.valor_total,
                };
                if (item.valor_unitario < minPrice) {
                    minPrice = item.valor_unitario;
                    minFornecedor = quote.fornecedor;
                }
                if (item.valor_unitario > maxPrice) {
                    maxPrice = item.valor_unitario;
                    maxFornecedor = quote.fornecedor;
                }
            }
        });

        const variacao = minPrice > 0 ? ((maxPrice - minPrice) / minPrice) * 100 : 0;

        return {
            item: itemDesc,
            precos_por_fornecedor: precosPorFornecedor,
            menor_preco: { fornecedor: minFornecedor, valor: minPrice },
            maior_preco: { fornecedor: maxFornecedor, valor: maxPrice },
            variacao_percentual: Math.round(variacao * 100) / 100,
            recomendacao: minFornecedor,
        };
    });

    return {
        success: true,
        tipo_analise: 'Mapa de Cotação Automático',
        resultado: {
            mapa_cotacao: {
                pedido_id,
                data_geracao: new Date().toISOString(),
                total_fornecedores: quotes.length,
                total_itens: allItems.size,
            },
            comparativo_itens: comparativoItens,
            totais_por_fornecedor: totaisPorFornecedor,
            ranking_final: ranking,
            recomendacao_compra: {
                fornecedor_recomendado: ranking[0]?.fornecedor || '-',
                economia_vs_mais_caro: Math.round(economia * 100) / 100,
                economia_percentual: Math.round(economiaPercent * 100) / 100,
                justificativa: `${ranking[0]?.fornecedor} oferece o melhor custo-benefício com total de R$ ${cheapest.total_geral.toFixed(2)}.`,
                ressalvas: [
                    'Verificar disponibilidade de estoque',
                    'Confirmar prazo de entrega',
                    cheapest.condicao_pagamento.toLowerCase().includes('vista')
                        ? 'Pagamento à vista pode impactar fluxo de caixa'
                        : 'Condições de pagamento favoráveis',
                ],
            },
            alertas: economia > 500 ? [`Diferença significativa de R$ ${economia.toFixed(2)} entre cotações`] : [],
        },
        acoes_sugeridas: [
            `Contatar ${ranking[0]?.fornecedor} para fechamento`,
            'Validar disponibilidade de estoque',
            'Confirmar prazo de entrega',
            'Negociar condições de pagamento se necessário',
        ],
        metadata: {
            gerado_em: new Date().toISOString(),
            processado_por: 'Agente Comparador de Cotações v1.0',
        },
    };
}

export async function compararCotacoes(
    request: CompareQuotesRequest
): Promise<CompareQuotesResponse> {
    try {
        await mockDelay(1800);

        if (USE_MOCK) {
            return generateMockComparison(request);
        }

        // Real API call
        const response = await fetch(N8N_WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(request),
        });

        if (!response.ok) {
            throw new Error(`Erro na API: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Erro ao comparar cotações:', error);
        return {
            success: false,
            tipo_analise: 'Erro',
            resultado: {
                mapa_cotacao: {
                    pedido_id: request.pedido_id,
                    data_geracao: new Date().toISOString(),
                    total_fornecedores: 0,
                    total_itens: 0,
                },
                comparativo_itens: [],
                totais_por_fornecedor: [],
                ranking_final: [],
                recomendacao_compra: {
                    fornecedor_recomendado: '-',
                    economia_vs_mais_caro: 0,
                    economia_percentual: 0,
                    justificativa: 'Não foi possível processar a comparação',
                    ressalvas: [],
                },
                alertas: ['Erro ao processar comparação'],
            },
            acoes_sugeridas: ['Tente novamente'],
            metadata: {
                gerado_em: new Date().toISOString(),
                processado_por: 'Sistema',
            },
        };
    }
}
