# Portal de Compras IGEVE

O **Portal de Compras IGEVE** é uma plataforma web moderna desenvolvida para o **Instituto de Gestão e Valorização da Educação**. O sistema atua como uma interface inteligente para processos de suprimentos, integrando-se a fluxos de automação e IA para agilizar a tomada de decisão e garantir a conformidade legal.

## 🚀 Visão Geral

O projeto automatiza três pilares críticos da gestão de compras:
1. **Classificação de Compras**: Análise inteligente de solicitações para definição automática de modalidade (Pequeno Valor, Simplificado, Seletivo ou Grande Vulto).
2. **Validação de CNDs**: Verificação automatizada da regularidade fiscal de fornecedores.
3. **Liberação de Pagamento**: Checklist rigoroso de conformidade documental para autorização financeira.

## 🛠️ Stack Tecnológica

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Linguagem**: [TypeScript](https://www.typescript.org/)
- **Estilização**: [Tailwind CSS](https://tailwindcss.com/)
- **Componentes**: Componentes customizados baseados em Radix UI/Shadcn padrões
- **Ícones**: [Lucide React](https://lucide.dev/)
- **Animações**: Framer Motion & Tailwind Animations
- **Integração**: Server Actions com suporte a Webhooks n8n

## 📋 Módulos do Sistema

### 1. Classificador de Compras (`/compras`)
Permite descrever uma necessidade de compra em linguagem natural. O sistema:
- Extrai automaticamente valores e quantidades.
- Calcula o valor em **Salários Mínimos (R$ 1.518,00 base 2026)**.
- Define a modalidade legal e os requisitos de cotação.
- Lista documentos obrigatórios e fluxo de tramitação.

### 2. Validador de CNDs (`/cnds`)
Gestão da regularidade fiscal:
- Cadastro de certidões (Federal, Estadual, Municipal, FGTS, etc.).
- Verificação de prazos de validade e divergências de CNPJ.
- Geração automática de mensagens de pendência para fornecedores.
- Status geral de aprovação para contratação.

### 3. Liberação de Pagamento (`/pagamento`)
Checklist final de faturamento:
- Conferência de Nota Fiscal, Termos e Mapas de Cotação.
- Identificação de pendências críticas que impedem o pagamento.
- Recomendação final do sistema para o setor financeiro.

## 🎨 Design System

O projeto segue um padrão **Corporativo Refinado**, utilizando:
- **Cores Primárias**: Slate-900 (Primária), Blue-600 (Ação/Destaque).
- **Semântica de Status**: Emerald (Sucesso/Liberado), Amber (Atenção/Pendente), Rose (Erro/Bloqueado).
- **Tipografia**: Inter (Sans-serif moderna).
- **Componentes**: Cards com elevação sutil, badges informativos e feedback visual de progresso.

## ⚙️ Configuração e Instalação

### Pré-requisitos
- Node.js 18.x ou superior
- NPM ou Yarn

### Instalação
1. Clone o repositório
2. Entre na pasta do projeto:
   ```bash
   cd portal-compras
   ```
3. Instale as dependências:
   ```bash
   npm install
   ```
4. Configure as variáveis de ambiente (`.env.local`):
   ```env
   # Webhooks n8n
   N8N_COMPRAS_WEBHOOK_URL=https://seu-n8n/webhook/igeve-compras
   N8N_CND_WEBHOOK_URL=https://seu-n8n/webhook/igeve-validar-cnds
   N8N_PAGAMENTO_WEBHOOK_URL=https://seu-n8n/webhook/igeve-validar-pagamento
   
   # Modo Mock (true para usar dados de teste)
   USE_MOCK_API=true
   ```

### Execução
Desenvolvimento:
```bash
npm run dev
```

Build de Produção:
```bash
npm run build
npm start
```

## 📂 Estrutura de Pastas

```
src/
├── app/                  # Rotas e Páginas (Next.js App Router)
│   ├── actions/          # Server Actions para chamadas de API
│   ├── compras/          # Módulo Classificador
│   ├── cnds/             # Módulo Validador CNDs
│   └── pagamento/        # Módulo Pagamento
├── components/           # Componentes React
│   ├── ui/               # Componentes de interface base
│   ├── dashboard/        # Componentes específicos de visualização
│   └── layout/           # Sidebar, Header e Navegação
├── lib/                  # Utilitários, Tipos e Dados Mock
└── styles/               # Configurações globais de CSS
```

## 📄 Regras de Negócio (Modalidades 2026)

| Modalidade | Faixa em SM | Valor Real (R$) |
|------------|-------------|-----------------|
| Pequeno Valor | < 2 SM | Até R$ 3.036,00 |
| Simplificado | 2 - 10 SM | R$ 3.036,01 - R$ 15.180,00 |
| Seletivo | 10 - 100 SM | R$ 15.180,01 - R$ 151.800,00 |
| Grande Vulto | > 100 SM | Acima de R$ 151.800,00 |

---
© 2026 IGEVE - Instituto de Gestão e Valorização da Educação.
