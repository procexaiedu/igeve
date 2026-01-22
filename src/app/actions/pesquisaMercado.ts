'use server';

// ============================================================
// IGEVE - Server Action: Pesquisa de Mercado
// Integra com o Agente de Inteligência de Mercado v1.0
// ============================================================

import { mockDelay } from '@/lib/mock-data';

const N8N_WEBHOOK_URL = process.env.N8N_MARKET_INTELLIGENCE_WEBHOOK_URL || '';
const USE_MOCK = process.env.USE_MOCK_API !== 'false';

// Types
export interface MarketIntelligenceRequest {
    item_name: string;
    item_description?: string;
    quantity: number;
    unit: string;
    location: string;
    urgency: 'normal' | 'urgente';
    requester?: string;
    department?: string;
}

export interface PriceBenchmarkResult {
    produto: string;
    preco_unitario: number;
    vendedor: string;
    link: string;
    avaliacao: string;
    frete_estimado: number;
}

export interface SupplierResult {
    nome: string;
    endereco: string;
    telefone: string;
    email: string | null;
    website: string | null;
    avaliacao: string;
    num_avaliacoes: number;
    especialidades: string[];
    distancia_km: number;
    score_recomendacao: number;
}

export interface MarketIntelligenceResponse {
    success: boolean;
    pedido: {
        id: string;
        item: string;
        tipo: 'produto_comum' | 'servico' | 'produto_especifico';
        estrategia: 'price_benchmark' | 'supplier_discovery';
    };
    tipo_analise: string;
    resultado: {
        item_pesquisado: string;
        // Price Benchmark
        resultados?: PriceBenchmarkResult[];
        analise?: {
            preco_medio: number;
            preco_minimo: number;
            preco_maximo: number;
            preco_alvo_recomendado: number;
            economia_potencial_percentual: number;
        };
        argumentos_negociacao?: string[];
        // Supplier Discovery
        regiao_busca?: string;
        fornecedores?: SupplierResult[];
        total_encontrados?: number;
        recomendacao_top3?: string[];
        proximos_passos?: string[];
        recomendacao?: string;
    };
    acao_recomendada: string;
    metadata: {
        timestamp: string;
        processado_por: string;
        modelo_utilizado: string;
    };
}

// Mock data
const mockPriceBenchmark: MarketIntelligenceResponse = {
    success: true,
    pedido: {
        id: `PED-${Date.now()}`,
        item: 'Toner HP 85A',
        tipo: 'produto_comum',
        estrategia: 'price_benchmark',
    },
    tipo_analise: 'Benchmark de Preços',
    resultado: {
        item_pesquisado: 'Toner HP 85A',
        resultados: [
            {
                produto: 'Toner HP 85A CE285A Original',
                preco_unitario: 189.9,
                vendedor: 'KaBuM!',
                link: 'https://kabum.com.br',
                avaliacao: '4.8/5',
                frete_estimado: 15.0,
            },
            {
                produto: 'Toner HP 85A CE285A',
                preco_unitario: 175.0,
                vendedor: 'Mercado Livre',
                link: 'https://mercadolivre.com.br',
                avaliacao: '4.5/5',
                frete_estimado: 0.0,
            },
            {
                produto: 'Toner HP CE285A Compatível',
                preco_unitario: 89.9,
                vendedor: 'Amazon',
                link: 'https://amazon.com.br',
                avaliacao: '4.2/5',
                frete_estimado: 12.0,
            },
        ],
        analise: {
            preco_medio: 151.6,
            preco_minimo: 89.9,
            preco_maximo: 189.9,
            preco_alvo_recomendado: 145.0,
            economia_potencial_percentual: 23,
        },
        argumentos_negociacao: [
            'Encontramos o mesmo produto por R$ 89,90 na Amazon (compatível)',
            'A média de mercado para originais é R$ 182,45',
            'Para quantidade de 10 unidades, é possível negociar desconto de volume de 10-15%',
        ],
    },
    acao_recomendada: 'Use o preço alvo de R$ 145,00 como referência na negociação',
    metadata: {
        timestamp: new Date().toISOString(),
        processado_por: 'Agente de Inteligência de Mercado v1.0',
        modelo_utilizado: 'GPT-4o-mini',
    },
};

const mockSupplierDiscovery: MarketIntelligenceResponse = {
    success: true,
    pedido: {
        id: `PED-${Date.now()}`,
        item: 'Manutenção de ar condicionado',
        tipo: 'servico',
        estrategia: 'supplier_discovery',
    },
    tipo_analise: 'Descoberta de Fornecedores',
    resultado: {
        item_pesquisado: 'Manutenção de ar condicionado',
        regiao_busca: 'São Paulo, SP',
        fornecedores: [
            {
                nome: 'Clima Perfeito Refrigeração',
                endereco: 'Rua das Flores, 123 - São Paulo, SP',
                telefone: '(11) 4444-5555',
                email: 'contato@climaperfeito.com.br',
                website: 'www.climaperfeito.com.br',
                avaliacao: '4.7/5',
                num_avaliacoes: 89,
                especialidades: ['Ar condicionado', 'Manutenção preventiva', 'Split'],
                distancia_km: 2.5,
                score_recomendacao: 92,
            },
            {
                nome: 'Frio Sul Ar Condicionado',
                endereco: 'Av. Principal, 456 - São Paulo, SP',
                telefone: '(11) 3333-4444',
                email: null,
                website: 'www.friosul.com.br',
                avaliacao: '4.5/5',
                num_avaliacoes: 156,
                especialidades: ['Ar condicionado', 'Instalação', 'VRF'],
                distancia_km: 8.2,
                score_recomendacao: 85,
            },
            {
                nome: 'AR Tech Soluções',
                endereco: 'Av. Paulista, 1000 - São Paulo, SP',
                telefone: '(11) 2222-3333',
                email: 'comercial@artech.com.br',
                website: 'www.artech.com.br',
                avaliacao: '4.3/5',
                num_avaliacoes: 67,
                especialidades: ['Climatização', 'Manutenção', 'Projetos'],
                distancia_km: 5.1,
                score_recomendacao: 78,
            },
        ],
        total_encontrados: 7,
        recomendacao_top3: ['Clima Perfeito Refrigeração', 'Frio Sul Ar Condicionado', 'AR Tech Soluções'],
        proximos_passos: [
            'Contatar Clima Perfeito para cotação',
            'Solicitar referências de trabalhos anteriores',
            'Verificar disponibilidade para atendimento',
        ],
    },
    acao_recomendada: 'Entre em contato com os fornecedores sugeridos para solicitar cotação',
    metadata: {
        timestamp: new Date().toISOString(),
        processado_por: 'Agente de Inteligência de Mercado v1.0',
        modelo_utilizado: 'GPT-4o-mini',
    },
};

// Classify item type based on keywords
function classifyItem(itemName: string): 'produto_comum' | 'servico' | 'produto_especifico' {
    const servicoKeywords = ['serviço', 'manutenção', 'consultoria', 'instalação', 'reparo', 'limpeza', 'transporte', 'locação'];
    const produtoComumKeywords = ['papel', 'toner', 'cartucho', 'caneta', 'mouse', 'teclado', 'monitor', 'cabo', 'pendrive', 'resma'];

    const lowerItem = itemName.toLowerCase();

    if (servicoKeywords.some((kw) => lowerItem.includes(kw))) {
        return 'servico';
    }
    if (produtoComumKeywords.some((kw) => lowerItem.includes(kw))) {
        return 'produto_comum';
    }
    return 'produto_especifico';
}

export async function pesquisaMercado(
    request: MarketIntelligenceRequest
): Promise<MarketIntelligenceResponse> {
    try {
        await mockDelay(2000);

        if (USE_MOCK) {
            const tipoItem = classifyItem(request.item_name);

            if (tipoItem === 'produto_comum') {
                return {
                    ...mockPriceBenchmark,
                    pedido: {
                        ...mockPriceBenchmark.pedido,
                        id: `PED-${Date.now()}`,
                        item: request.item_name,
                    },
                    resultado: {
                        ...mockPriceBenchmark.resultado,
                        item_pesquisado: request.item_name,
                    },
                };
            } else {
                return {
                    ...mockSupplierDiscovery,
                    pedido: {
                        ...mockSupplierDiscovery.pedido,
                        id: `PED-${Date.now()}`,
                        item: request.item_name,
                        tipo: tipoItem,
                    },
                    resultado: {
                        ...mockSupplierDiscovery.resultado,
                        item_pesquisado: request.item_name,
                        regiao_busca: request.location,
                    },
                };
            }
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
        console.error('Erro na pesquisa de mercado:', error);
        return {
            success: false,
            pedido: {
                id: `PED-${Date.now()}`,
                item: request.item_name,
                tipo: 'produto_especifico',
                estrategia: 'supplier_discovery',
            },
            tipo_analise: 'Erro',
            resultado: {
                item_pesquisado: request.item_name,
            },
            acao_recomendada: 'Tente novamente ou faça a pesquisa manualmente',
            metadata: {
                timestamp: new Date().toISOString(),
                processado_por: 'Sistema',
                modelo_utilizado: '-',
            },
        };
    }
}
