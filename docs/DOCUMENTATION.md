# Documentação Técnica - IGEVE Portal de Compras & Automação

## 1. Visão Geral do Projeto

Este projeto consiste em uma plataforma integrada para a automação e gestão dos processos de compras do **IGEVE (Instituto de Gestão e Valorização da Educação)**. O sistema combina uma interface web moderna com agentes de Inteligência Artificial orquestrados via n8n para garantir conformidade, agilidade e padronização nos processos de aquisição.

### Objetivos Principais
- **Automatizar a classificação de compras** com base no regulamento vigente (Janeiro 2026).
- **Validar automaticamente** Certidões Negativas de Débitos (CNDs).
- **Auditar documentos para liberação de pagamento** (NF, relatórios, orçamentos).
- **Centralizar a comunicação** entre os setores de Pedidos, Faturamento e Financeiro.

---

## 2. Arquitetura do Sistema

O sistema é composto por dois módulos principais que operam de forma integrada:

1.  **Frontend (Portal de Compras)**: Aplicação Next.js que serve como interface para os colaboradores lançarem solicitações e acompanharem status.
2.  **Backend (Agentes n8n)**: Workflows de automação que processam os dados, executam regras de negócio complexas e utilizam LLMs (DeepSeek/GLM) para análise semântica e documental.

```mermaid
graph TD
    A[Portal de Compras (Next.js)] -->|Webhook POST| B(n8n: Fluxo Mestre de Compras)
    A -->|Webhook POST| C(n8n: Validador de CNDs)
    A -->|Webhook POST| D(n8n: Validador de Pagamento)
    
    B -->|Retorna Classificação| A
    C -->|Retorna Status CNDs| A
    D -->|Retorna Liberação| A
```

---

## 3. Detalhamento dos Workflows n8n

### 3.1. IGEVE - Fluxo Mestre de Compras v1.0
**Arquivo:** `IGEVE - Fluxo Mestre de Compras v1.0.json`

Este é o fluxo de entrada para novas solicitações. Ele interpreta o pedido em linguagem natural e determina o rito de compra legalmente exigido.

-   **Entrada:** Texto livre (ex: "Preciso comprar 10 computadores") ou JSON estruturado.
-   **Agentes IA:**
    -   **Agente Extrator:** Identifica item, quantidade, valor estimado, urgência e unidade solicitante.
    -   **Agente Classificador:** Cruza os dados extraídos com o *Regulamento de Compras* (limites de Salário Mínimo).
-   **Regras de Negócio (Base 2026 - Salário Mínimo R$ 1.518,00):**
    -   **Pequeno Valor (< 2 SM):** Até R$ 3.036,00.
    -   **Simplificado (2-10 SM):** R$ 3.036,01 a R$ 15.180,00 (Requer 3 cotações informais).
    -   **Seletivo (10-100 SM):** R$ 15.180,01 a R$ 151.800,00 (Requer cotações formais + CNDs).
    -   **Grande Vulto (> 100 SM):** Acima de R$ 151.800,00.
-   **Saída:** JSON contendo a modalidade, lista de documentos necessários, fluxo de aprovação e prazos estimados.

### 3.2. IGEVE - Agente Validador de CNDs v1.0
**Arquivo:** `IGEVE - Agente Validador de CNDs v1.0.json`

Responsável por garantir a regularidade fiscal dos fornecedores antes da contratação ou pagamento.

-   **Entrada:** Dados do fornecedor (CNPJ, Razão Social) e lista de certidões apresentadas.
-   **Agentes IA:**
    -   **Agente Validador CNDs:** Analisa datas de emissão/validade e consistência do CNPJ.
-   **Validações Realizadas:**
    -   Validade temporal (Emissão < Data Atual < Validade).
    -   Correspondência de CNPJ (Matriz/Filial).
    -   Presença de todas as certidões obrigatórias (Federal, Estadual, Municipal, FGTS, Trabalhista).
-   **Saída:** Status `APROVADO`, `REPROVADO` ou `PENDENTE`, com lista detalhada de pendências.

### 3.3. IGEVE - Agente Validador de Pagamento v1.0
**Arquivo:** `IGEVE - Agente Validador de Pagamento v1.0.json`

Atua no fim do processo, verificando se toda a documentação está apta para autorizar o desembolso financeiro.

-   **Entrada:** ID do processo, Nota Fiscal, Orçamentos e Relatórios.
-   **Agentes IA:**
    -   **Agente Validador Pagamento:** Realiza um "checklist cruzado" (Three-way match).
-   **Regras de Auditoria:**
    -   **Nota Fiscal:** Deve citar o "Termo de Colaboração" correto.
    -   **Orçamento:** Deve ser datado ANTES da Nota Fiscal e estar assinado.
    -   **Relatório de Atividades:** Deve referir-se ao mês de execução (subsequente).
    -   **Valores:** Divergência máxima tolerada de 5%.
-   **Saída:** Autorização de pagamento (`true`/`false`), pendências críticas (bloqueantes) e não-críticas.

---

## 4. Portal de Compras (Frontend)

Localizado em `/portal-compras`, o frontend é construído sobre **Next.js 14**. Ele consome os webhooks dos workflows acima para fornecer feedback em tempo real.

### Estrutura de Diretórios Relevante
-   `src/app/compras`: Interface para o **Fluxo Mestre**.
-   `src/app/cnds`: Interface para upload e validação de certidões (**Validador CNDs**).
-   `src/app/pagamento`: Interface para o checklist final (**Validador Pagamento**).

---

## 5. Como Utilizar

### 5.1. Instalação dos Workflows
1.  Abra seu n8n.
2.  Importe os arquivos `.json` localizados na raiz deste projeto.
3.  Configure as credenciais do **OpenRouter** nos nós de IA (Agentes).
4.  Ative os workflows.

### 5.2. Configuração do Portal
1.  Navegue até `portal-compras/`.
2.  Copie `.env.example` para `.env.local` e preencha as URLs de Webhook (Production URL) geradas pelo n8n.
    ```env
    N8N_COMPRAS_WEBHOOK_URL=...
    N8N_CND_WEBHOOK_URL=...
    N8N_PAGAMENTO_WEBHOOK_URL=...
    ```
3.  Instale e execute:
    ```bash
    npm install
    npm run dev
    ```

---
*Documentação gerada automaticamente pela Assistência de IA - IGEVE.*
