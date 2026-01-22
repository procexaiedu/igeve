# 🧠 Agente de Inteligência de Mercado v1.0

## Documentação do Sistema - ProceX IA

---

## Visão Geral

O **Agente de Inteligência de Mercado** é um sistema de automação inteligente construído em n8n que auxilia o setor de compras em três frentes principais:

1. **Benchmark Automático de Preços** - Pesquisa preços em tempo real no Google Shopping, Mercado Livre e outras fontes
2. **Descoberta de Fornecedores** - Encontra e qualifica novos fornecedores na região do pedido
3. **Leitura de Orçamentos (Quote Parser)** - Extrai dados de PDFs/imagens de orçamentos automaticamente
4. **Comparador de Cotações** - Gera mapas de cotação comparativos automaticamente

---

## Arquitetura do Sistema

```
┌─────────────────────────────────────────────────────────────────────┐
│                    WORKFLOW PRINCIPAL                                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────────┐    ┌─────────────────┐    ┌───────────────┐  │
│  │ Webhook:         │    │ Validar &       │    │ Router:       │  │
│  │ /market-         │───►│ Enriquecer      │───►│ Estratégia    │  │
│  │ intelligence     │    │ Input           │    │ de Busca      │  │
│  └──────────────────┘    └─────────────────┘    └───────┬───────┘  │
│                                                          │          │
│                          ┌──────────────────────────────┼──────┐   │
│                          │                              │      │   │
│                          ▼                              ▼      │   │
│  ┌─────────────────────────────┐    ┌─────────────────────────┐│   │
│  │ Agente: Benchmark Preços    │    │ Agente: Descoberta      ││   │
│  │ ├─ OpenAI GPT-4o-mini       │    │ Fornecedores            ││   │
│  │ ├─ Tool: Google Shopping    │    │ ├─ OpenAI GPT-4o-mini   ││   │
│  │ ├─ Tool: Mercado Livre      │    │ ├─ Tool: Google Places  ││   │
│  │ └─ Tool: Calculadora        │    │ └─ Tool: Web Search     ││   │
│  └─────────────┬───────────────┘    └──────────┬──────────────┘│   │
│                │                               │               │   │
│                └───────────────┬───────────────┘               │   │
│                                ▼                               │   │
│                    ┌─────────────────────┐                     │   │
│                    │ Merge & Processar   │                     │   │
│                    │ Resultados          │                     │   │
│                    └──────────┬──────────┘                     │   │
│                               ▼                                │   │
│                    ┌─────────────────────┐                     │   │
│                    │ Resposta Webhook    │                     │   │
│                    └─────────────────────┘                     │   │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                    QUOTE PARSER                                      │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────────┐    ┌─────────────────┐    ┌───────────────┐  │
│  │ Webhook:         │    │ Extrair         │    │ Agente:       │  │
│  │ /quote-parser    │───►│ Arquivo         │───►│ Leitor de     │  │
│  │ (POST + Binary)  │    │                 │    │ Orçamentos    │  │
│  └──────────────────┘    └─────────────────┘    │ ├─ GPT-4o     │  │
│                                                 │ │   (Vision)  │  │
│                                                 │ └─ Doc Tool   │  │
│                                                 └───────┬───────┘  │
│                                                         ▼          │
│                                           ┌─────────────────────┐  │
│                                           │ Construir Mapa de   │  │
│                                           │ Cotação             │  │
│                                           └──────────┬──────────┘  │
│                                                      ▼             │
│                                           ┌─────────────────────┐  │
│                                           │ Resposta JSON       │  │
│                                           └─────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                    COMPARADOR DE COTAÇÕES                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────────┐    ┌─────────────────────────────┐            │
│  │ Webhook:         │    │ Agente: Comparador          │            │
│  │ /compare-quotes  │───►│ ├─ OpenAI GPT-4o            │            │
│  │ (POST + JSON)    │    │ └─ Tool: Calculadora        │            │
│  └──────────────────┘    └─────────────┬───────────────┘            │
│                                        ▼                            │
│                          ┌─────────────────────────────┐            │
│                          │ Formatar Comparativo        │            │
│                          └─────────────┬───────────────┘            │
│                                        ▼                            │
│                          ┌─────────────────────────────┐            │
│                          │ Resposta JSON com Mapa      │            │
│                          └─────────────────────────────┘            │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Endpoints da API

### 1. Pesquisa de Mercado (Preços + Fornecedores)

**Endpoint:** `POST /webhook/market-intelligence`

**Descrição:** Classifica automaticamente o tipo de item e executa a estratégia adequada.

**Request Body:**
```json
{
  "item_name": "Toner HP 85A",
  "item_description": "Toner original HP 85A para impressora LaserJet P1102",
  "quantity": 10,
  "unit": "un",
  "location": "São Paulo, SP",
  "urgency": "normal",
  "requester": "João Silva",
  "department": "TI"
}
```

**Response (Produto Comum - Benchmark de Preços):**
```json
{
  "success": true,
  "pedido": {
    "id": "PED-1706000000000",
    "item": "Toner HP 85A",
    "tipo": "produto_comum",
    "estrategia": "price_benchmark"
  },
  "tipo_analise": "Benchmark de Preços",
  "resultado": {
    "item_pesquisado": "Toner HP 85A",
    "resultados": [
      {
        "produto": "Toner HP 85A CE285A Original",
        "preco_unitario": 189.90,
        "vendedor": "KaBuM!",
        "link": "https://...",
        "avaliacao": "4.8/5",
        "frete_estimado": 15.00
      },
      {
        "produto": "Toner HP 85A CE285A",
        "preco_unitario": 175.00,
        "vendedor": "Mercado Livre",
        "link": "https://...",
        "avaliacao": "4.5/5",
        "frete_estimado": 0.00
      }
    ],
    "analise": {
      "preco_medio": 182.45,
      "preco_minimo": 175.00,
      "preco_maximo": 210.00,
      "preco_alvo_recomendado": 178.50,
      "economia_potencial_percentual": 15
    },
    "recomendacao": "O preço alvo recomendado é R$ 178,50. Se seu fornecedor atual cobrar acima disso, você tem margem para negociação.",
    "argumentos_negociacao": [
      "Encontramos o mesmo produto por R$ 175,00 no Mercado Livre",
      "A média de mercado é R$ 182,45, qualquer valor acima está fora da curva",
      "Para quantidade de 10 unidades, é possível negociar desconto de volume"
    ]
  },
  "acao_recomendada": "Use o preço alvo como referência na negociação com fornecedores",
  "metadata": {
    "timestamp": "2024-01-23T10:30:00.000Z",
    "processado_por": "Agente de Inteligência de Mercado v1.0",
    "modelo_utilizado": "GPT-4o-mini"
  }
}
```

**Response (Serviço/Específico - Descoberta de Fornecedores):**
```json
{
  "success": true,
  "pedido": {
    "id": "PED-1706000000001",
    "item": "Manutenção de ar condicionado",
    "tipo": "servico",
    "estrategia": "supplier_discovery"
  },
  "tipo_analise": "Descoberta de Fornecedores",
  "resultado": {
    "item_pesquisado": "Manutenção de ar condicionado",
    "regiao_busca": "Rio Grande da Serra, SP",
    "fornecedores": [
      {
        "nome": "Clima Perfeito Refrigeração",
        "endereco": "Rua das Flores, 123 - Rio Grande da Serra, SP",
        "telefone": "(11) 4444-5555",
        "email": "contato@climaperfeito.com.br",
        "website": "www.climaperfeito.com.br",
        "avaliacao": "4.7/5",
        "num_avaliacoes": 89,
        "especialidades": ["Ar condicionado", "Manutenção preventiva", "Split"],
        "distancia_km": 2.5,
        "score_recomendacao": 92
      },
      {
        "nome": "Frio Sul Ar Condicionado",
        "endereco": "Av. Principal, 456 - Mauá, SP",
        "telefone": "(11) 3333-4444",
        "email": null,
        "website": "www.friosul.com.br",
        "avaliacao": "4.5/5",
        "num_avaliacoes": 156,
        "especialidades": ["Ar condicionado", "Instalação", "VRF"],
        "distancia_km": 8.2,
        "score_recomendacao": 85
      }
    ],
    "total_encontrados": 7,
    "recomendacao_top3": ["Clima Perfeito Refrigeração", "Frio Sul Ar Condicionado", "AR Tech Soluções"],
    "proximos_passos": [
      "Contatar Clima Perfeito para cotação urgente",
      "Solicitar referências de trabalhos anteriores",
      "Verificar disponibilidade para atendimento esta semana"
    ]
  },
  "acao_recomendada": "Entre em contato com os fornecedores sugeridos para solicitar cotação",
  "metadata": {
    "timestamp": "2024-01-23T10:35:00.000Z",
    "processado_por": "Agente de Inteligência de Mercado v1.0",
    "modelo_utilizado": "GPT-4o-mini"
  }
}
```

---

### 2. Leitura de Orçamentos (Quote Parser)

**Endpoint:** `POST /webhook/quote-parser`

**Descrição:** Extrai dados estruturados de orçamentos em PDF ou imagem.

**Request Body (JSON com Base64):**
```json
{
  "quote_id": "QT-001",
  "pedido_id": "PED-1706000000000",
  "fornecedor": "Distribuidora ABC",
  "file_base64": "JVBERi0xLjQKJ...",
  "file_type": "application/pdf",
  "notes": "Orçamento recebido por email"
}
```

**Request Body (Multipart Form com arquivo):**
```
Content-Type: multipart/form-data

quote_id: QT-001
pedido_id: PED-1706000000000
fornecedor: Distribuidora ABC
file: [arquivo.pdf]
```

**Response:**
```json
{
  "status": "processado",
  "quote_id": "QT-001",
  "pedido_id": "PED-1706000000000",
  "dados_extraidos": {
    "fornecedor": {
      "razao_social": "Distribuidora ABC Ltda",
      "cnpj": "12.345.678/0001-90",
      "endereco": "Rua Comercial, 500 - São Paulo, SP",
      "telefone": "(11) 2222-3333",
      "email": "vendas@distrib-abc.com.br",
      "vendedor": "Carlos Souza"
    },
    "itens": [
      {
        "linha": 1,
        "descricao": "Toner HP 85A CE285A Original",
        "codigo": "HP-85A",
        "quantidade": 10,
        "unidade": "UN",
        "valor_unitario": 185.00,
        "valor_total": 1850.00,
        "observacao": ""
      },
      {
        "linha": 2,
        "descricao": "Papel A4 75g/m² 500 folhas",
        "codigo": "PAPEL-A4",
        "quantidade": 50,
        "unidade": "PCT",
        "valor_unitario": 25.90,
        "valor_total": 1295.00,
        "observacao": "Chamex ou similar"
      }
    ],
    "condicoes": {
      "prazo_entrega": "5 dias úteis",
      "validade_orcamento": "15 dias",
      "condicao_pagamento": "28 dias faturado",
      "frete": {
        "incluso": true,
        "valor": 0.00
      },
      "garantia": "Conforme fabricante",
      "observacoes": "Sujeito à disponibilidade de estoque"
    },
    "totais": {
      "subtotal": 3145.00,
      "desconto": 0.00,
      "impostos": 0.00,
      "frete": 0.00,
      "total_geral": 3145.00
    },
    "confianca_extracao": 95,
    "campos_incertos": [],
    "alertas": []
  },
  "resumo": {
    "fornecedor": "Distribuidora ABC Ltda",
    "total_itens": 2,
    "valor_total": 3145.00,
    "validade": "15 dias",
    "prazo_entrega": "5 dias úteis"
  },
  "confianca": 95,
  "alertas": [],
  "processado_em": "2024-01-23T10:40:00.000Z"
}
```

---

### 3. Comparador de Cotações

**Endpoint:** `POST /webhook/compare-quotes`

**Descrição:** Compara múltiplas cotações e gera mapa de cotação automático.

**Request Body:**
```json
{
  "pedido_id": "PED-1706000000000",
  "quotes": [
    {
      "fornecedor": "Distribuidora ABC",
      "itens": [
        {"descricao": "Toner HP 85A", "quantidade": 10, "valor_unitario": 185.00, "valor_total": 1850.00}
      ],
      "frete": 0,
      "prazo_entrega": "5 dias úteis",
      "condicao_pagamento": "28 dias"
    },
    {
      "fornecedor": "Fornecedor XYZ",
      "itens": [
        {"descricao": "Toner HP 85A CE285A", "quantidade": 10, "valor_unitario": 175.00, "valor_total": 1750.00}
      ],
      "frete": 50,
      "prazo_entrega": "3 dias úteis",
      "condicao_pagamento": "À vista"
    },
    {
      "fornecedor": "Mega Distribuição",
      "itens": [
        {"descricao": "Toner HP 85A Original", "quantidade": 10, "valor_unitario": 195.00, "valor_total": 1950.00}
      ],
      "frete": 0,
      "prazo_entrega": "7 dias úteis",
      "condicao_pagamento": "30/60 dias"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "tipo_analise": "Mapa de Cotação Automático",
  "resultado": {
    "mapa_cotacao": {
      "pedido_id": "PED-1706000000000",
      "data_geracao": "2024-01-23T10:45:00.000Z",
      "total_fornecedores": 3,
      "total_itens": 1
    },
    "comparativo_itens": [
      {
        "item": "Toner HP 85A",
        "precos_por_fornecedor": {
          "Distribuidora ABC": {"unitario": 185.00, "total": 1850.00},
          "Fornecedor XYZ": {"unitario": 175.00, "total": 1750.00},
          "Mega Distribuição": {"unitario": 195.00, "total": 1950.00}
        },
        "menor_preco": {"fornecedor": "Fornecedor XYZ", "valor": 175.00},
        "maior_preco": {"fornecedor": "Mega Distribuição", "valor": 195.00},
        "variacao_percentual": 11.43,
        "recomendacao": "Fornecedor XYZ"
      }
    ],
    "totais_por_fornecedor": [
      {
        "fornecedor": "Distribuidora ABC",
        "subtotal_produtos": 1850.00,
        "frete": 0,
        "total_geral": 1850.00,
        "prazo_entrega": "5 dias úteis",
        "condicao_pagamento": "28 dias",
        "score_geral": 82
      },
      {
        "fornecedor": "Fornecedor XYZ",
        "subtotal_produtos": 1750.00,
        "frete": 50,
        "total_geral": 1800.00,
        "prazo_entrega": "3 dias úteis",
        "condicao_pagamento": "À vista",
        "score_geral": 88
      },
      {
        "fornecedor": "Mega Distribuição",
        "subtotal_produtos": 1950.00,
        "frete": 0,
        "total_geral": 1950.00,
        "prazo_entrega": "7 dias úteis",
        "condicao_pagamento": "30/60 dias",
        "score_geral": 75
      }
    ],
    "ranking_final": [
      {"posicao": 1, "fornecedor": "Fornecedor XYZ", "score": 88, "justificativa": "Melhor custo total e prazo mais rápido"},
      {"posicao": 2, "fornecedor": "Distribuidora ABC", "score": 82, "justificativa": "Bom equilíbrio entre preço e prazo de pagamento"},
      {"posicao": 3, "fornecedor": "Mega Distribuição", "score": 75, "justificativa": "Preço mais alto, porém melhores condições de pagamento"}
    ],
    "recomendacao_compra": {
      "fornecedor_recomendado": "Fornecedor XYZ",
      "economia_vs_mais_caro": 150.00,
      "economia_percentual": 7.69,
      "justificativa": "O Fornecedor XYZ oferece o melhor custo-benefício: menor preço total (R$ 1.800,00 com frete) e prazo de entrega mais rápido (3 dias). A única ressalva é a exigência de pagamento à vista.",
      "ressalvas": [
        "Pagamento à vista pode impactar fluxo de caixa",
        "Considerar negociar prazo de pagamento com Fornecedor XYZ",
        "Distribuidora ABC seria alternativa se prazo de 28 dias for essencial"
      ]
    },
    "alertas": []
  },
  "acoes_sugeridas": [
    "Contatar Fornecedor XYZ para fechamento",
    "Validar disponibilidade de estoque",
    "Confirmar prazo de entrega",
    "Negociar condições de pagamento se necessário"
  ],
  "metadata": {
    "gerado_em": "2024-01-23T10:45:00.000Z",
    "processado_por": "Agente Comparador de Cotações v1.0"
  }
}
```

---

## Configuração de Credenciais

O workflow requer as seguintes credenciais configuradas no n8n:

### 1. OpenAI API
- **Tipo:** Header Auth  
- **Nome sugerido:** `OpenAI API`
- **Configuração:**
  - Header Name: `Authorization`
  - Header Value: `Bearer sk-your-api-key`

### 2. Serper API (Google Search)
- **Tipo:** Header Auth
- **Nome sugerido:** `Serper API`
- **Configuração:**
  - Header Name: `X-API-KEY`
  - Header Value: `your-serper-api-key`
- **Como obter:** https://serper.dev

---

## Classificação Automática de Itens

O sistema classifica automaticamente os itens em três categorias:

| Tipo | Palavras-chave | Estratégia |
|------|----------------|------------|
| **Produto Comum** | papel, toner, cartucho, caneta, mouse, teclado, monitor, cabo, pendrive, etc. | Benchmark de Preços |
| **Serviço** | serviço, manutenção, consultoria, instalação, reparo, limpeza, transporte, locação | Descoberta de Fornecedores |
| **Produto Específico** | Qualquer item que não se encaixe nas categorias acima | Descoberta de Fornecedores |

---

## Fluxo de Uso Recomendado

```
1. Novo Pedido Classificado
   │
   └──► POST /webhook/market-intelligence
        │
        ├──► [Produto Comum] → Recebe Preço Alvo + Argumentos de Negociação
        │
        └──► [Serviço/Específico] → Recebe Lista de Fornecedores Qualificados
   
2. Colaborador Solicita Cotações
   │
   └──► Usa lista de fornecedores ou contatos próprios
   
3. Recebimento de Orçamentos
   │
   └──► POST /webhook/quote-parser (para cada orçamento)
        │
        └──► Recebe dados estruturados extraídos automaticamente
   
4. Comparação de Cotações
   │
   └──► POST /webhook/compare-quotes
        │
        └──► Recebe Mapa de Cotação com recomendação de compra
   
5. Decisão de Compra
   │
   └──► Colaborador valida recomendação e fecha negócio
```

---

## Diferenciais Técnicos

1. **Classificação Inteligente**: O sistema identifica automaticamente o tipo de item e aplica a estratégia correta
2. **Multi-Source Search**: Busca em múltiplas fontes (Google Shopping, Mercado Livre, Google Places)
3. **GPT-4o Vision**: Capaz de extrair dados de PDFs e imagens de orçamentos
4. **Scoring de Fornecedores**: Algoritmo de pontuação que considera preço, prazo, pagamento e confiabilidade
5. **Argumentos de Negociação**: Gera automaticamente argumentos para usar na negociação
6. **Error Handling**: Sistema global de tratamento de erros com logging

---

## Limitações e Considerações

1. **API Serper**: Requer créditos pagos para buscas no Google
2. **Mercado Livre API**: API pública, pode ter rate limiting
3. **OCR de PDFs**: Funciona melhor com PDFs bem formatados; PDFs escaneados podem ter menor precisão
4. **Custos OpenAI**: O uso de GPT-4o para Vision aumenta o custo por requisição

---

## Próximas Evoluções (Roadmap)

- [ ] Integração com PostgreSQL para histórico de cotações
- [ ] Dashboard de métricas de economia
- [ ] Notificações via WhatsApp/Slack
- [ ] Cache de preços para itens recorrentes
- [ ] Integração com ERPs (SAP, TOTVS)
- [ ] Machine Learning para previsão de preços

---

## Suporte

**Workflow ID:** `bOvu0DnwuMWCg5yu`

**Desenvolvido por:** ProceX IA  
**Versão:** 1.0  
**Data:** Janeiro 2026

---

*Este workflow foi criado seguindo as melhores práticas de desenvolvimento n8n e está pronto para produção após configuração das credenciais.*
