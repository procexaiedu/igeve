'use server';

// ============================================================
// IGEVE - Server Action: Quote Parser
// Integra com o Agente de Inteligência de Mercado v1.0
// ============================================================

import { mockDelay } from '@/lib/mock-data';

const N8N_WEBHOOK_URL = process.env.N8N_QUOTE_PARSER_WEBHOOK_URL || '';
const USE_MOCK = process.env.USE_MOCK_API !== 'false';

// Types
export interface QuoteItem {
    linha: number;
    descricao: string;
    codigo?: string;
    quantidade: number;
    unidade: string;
    valor_unitario: number;
    valor_total: number;
    observacao?: string;
}

export interface QuoteParserRequest {
    quote_id: string;
    pedido_id?: string;
    fornecedor: string;
    file_base64: string;
    file_type: string;
    notes?: string;
}

export interface QuoteParserResponse {
    status: 'processado' | 'erro';
    quote_id: string;
    pedido_id?: string;
    dados_extraidos: {
        fornecedor: {
            razao_social: string;
            cnpj: string;
            endereco: string;
            telefone: string;
            email: string;
            vendedor?: string;
        };
        itens: QuoteItem[];
        condicoes: {
            prazo_entrega: string;
            validade_orcamento: string;
            condicao_pagamento: string;
            frete: {
                incluso: boolean;
                valor: number;
            };
            garantia?: string;
            observacoes?: string;
        };
        totais: {
            subtotal: number;
            desconto: number;
            impostos: number;
            frete: number;
            total_geral: number;
        };
        confianca_extracao: number;
        campos_incertos: string[];
        alertas: string[];
    };
    resumo: {
        fornecedor: string;
        total_itens: number;
        valor_total: number;
        validade: string;
        prazo_entrega: string;
    };
    confianca: number;
    alertas: string[];
    processado_em: string;
}

// Mock data
const mockQuoteParserResponse: QuoteParserResponse = {
    status: 'processado',
    quote_id: 'QT-001',
    pedido_id: 'PED-001',
    dados_extraidos: {
        fornecedor: {
            razao_social: 'Distribuidora ABC Ltda',
            cnpj: '12.345.678/0001-90',
            endereco: 'Rua Comercial, 500 - São Paulo, SP',
            telefone: '(11) 2222-3333',
            email: 'vendas@distrib-abc.com.br',
            vendedor: 'Carlos Souza',
        },
        itens: [
            {
                linha: 1,
                descricao: 'Toner HP 85A CE285A Original',
                codigo: 'HP-85A',
                quantidade: 10,
                unidade: 'UN',
                valor_unitario: 185.0,
                valor_total: 1850.0,
                observacao: '',
            },
            {
                linha: 2,
                descricao: 'Papel A4 75g/m² 500 folhas',
                codigo: 'PAPEL-A4',
                quantidade: 50,
                unidade: 'PCT',
                valor_unitario: 25.9,
                valor_total: 1295.0,
                observacao: 'Chamex ou similar',
            },
            {
                linha: 3,
                descricao: 'Caneta esferográfica azul cx c/50',
                codigo: 'CAN-AZ-50',
                quantidade: 5,
                unidade: 'CX',
                valor_unitario: 45.0,
                valor_total: 225.0,
                observacao: '',
            },
        ],
        condicoes: {
            prazo_entrega: '5 dias úteis',
            validade_orcamento: '15 dias',
            condicao_pagamento: '28 dias faturado',
            frete: {
                incluso: true,
                valor: 0.0,
            },
            garantia: 'Conforme fabricante',
            observacoes: 'Sujeito à disponibilidade de estoque',
        },
        totais: {
            subtotal: 3370.0,
            desconto: 0.0,
            impostos: 0.0,
            frete: 0.0,
            total_geral: 3370.0,
        },
        confianca_extracao: 94,
        campos_incertos: [],
        alertas: [],
    },
    resumo: {
        fornecedor: 'Distribuidora ABC Ltda',
        total_itens: 3,
        valor_total: 3370.0,
        validade: '15 dias',
        prazo_entrega: '5 dias úteis',
    },
    confianca: 94,
    alertas: [],
    processado_em: new Date().toISOString(),
};

export async function parseQuote(request: QuoteParserRequest): Promise<QuoteParserResponse> {
    try {
        await mockDelay(2500);

        if (USE_MOCK) {
            return {
                ...mockQuoteParserResponse,
                quote_id: request.quote_id,
                pedido_id: request.pedido_id,
                dados_extraidos: {
                    ...mockQuoteParserResponse.dados_extraidos,
                    fornecedor: {
                        ...mockQuoteParserResponse.dados_extraidos.fornecedor,
                        razao_social: request.fornecedor || 'Fornecedor Exemplo Ltda',
                    },
                },
                resumo: {
                    ...mockQuoteParserResponse.resumo,
                    fornecedor: request.fornecedor || 'Fornecedor Exemplo Ltda',
                },
                processado_em: new Date().toISOString(),
            };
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
        console.error('Erro ao processar orçamento:', error);
        return {
            status: 'erro',
            quote_id: request.quote_id,
            pedido_id: request.pedido_id,
            dados_extraidos: {
                fornecedor: {
                    razao_social: request.fornecedor || '-',
                    cnpj: '-',
                    endereco: '-',
                    telefone: '-',
                    email: '-',
                },
                itens: [],
                condicoes: {
                    prazo_entrega: '-',
                    validade_orcamento: '-',
                    condicao_pagamento: '-',
                    frete: { incluso: false, valor: 0 },
                },
                totais: {
                    subtotal: 0,
                    desconto: 0,
                    impostos: 0,
                    frete: 0,
                    total_geral: 0,
                },
                confianca_extracao: 0,
                campos_incertos: [],
                alertas: ['Erro ao processar o documento'],
            },
            resumo: {
                fornecedor: request.fornecedor || '-',
                total_itens: 0,
                valor_total: 0,
                validade: '-',
                prazo_entrega: '-',
            },
            confianca: 0,
            alertas: ['Não foi possível extrair dados do documento'],
            processado_em: new Date().toISOString(),
        };
    }
}
