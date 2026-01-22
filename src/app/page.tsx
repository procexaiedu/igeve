'use client';

import Link from 'next/link';
import {
  ShoppingCart,
  FileCheck,
  CreditCard,
  ArrowRight,
  TrendingUp,
  Clock,
  CheckCircle,
  Building2,
} from 'lucide-react';
import { Card, StatCard } from '@/components/ui/Card';
import { SALARIO_MINIMO } from '@/lib/types';

// Cards de acesso aos módulos
const modulos = [
  {
    title: 'Classificador de Compras',
    description: 'Analise solicitações de compra e descubra automaticamente a modalidade correta baseada no valor em salários mínimos.',
    href: '/compras',
    icon: ShoppingCart,
    gradient: 'from-blue-500 to-blue-600',
    bgLight: 'bg-blue-50',
    textColor: 'text-blue-700',
    features: [
      'Classificação automática por valor',
      'Identificação de documentos necessários',
      'Fluxo de tramitação sugerido',
    ],
  },
  {
    title: 'Validador de CNDs',
    description: 'Verifique a regularidade fiscal dos fornecedores conferindo todas as certidões necessárias antes do pagamento.',
    href: '/cnds',
    icon: FileCheck,
    gradient: 'from-emerald-500 to-emerald-600',
    bgLight: 'bg-emerald-50',
    textColor: 'text-emerald-700',
    features: [
      'Validação de certidões federais, estaduais e municipais',
      'Alertas de vencimento',
      'Mensagem padrão para fornecedor',
    ],
  },
  {
    title: 'Liberação de Pagamento',
    description: 'Valide toda a documentação necessária e libere pagamentos com segurança e conformidade.',
    href: '/pagamento',
    icon: CreditCard,
    gradient: 'from-amber-500 to-amber-600',
    bgLight: 'bg-amber-50',
    textColor: 'text-amber-700',
    features: [
      'Checklist completo de documentos',
      'Identificação de pendências críticas',
      'Aprovação final do pagamento',
    ],
  },
];

// Faixas de modalidade
const faixas = [
  { nome: 'Pequeno Valor', faixa: '< 2 SM', valor: 'Até R$ 3.036,00', color: 'bg-emerald-500' },
  { nome: 'Simplificado', faixa: '2 - 10 SM', valor: 'R$ 3.036,01 - R$ 15.180,00', color: 'bg-blue-500' },
  { nome: 'Seletivo', faixa: '10 - 100 SM', valor: 'R$ 15.180,01 - R$ 151.800,00', color: 'bg-amber-500' },
  { nome: 'Grande Vulto', faixa: '> 100 SM', valor: 'Acima de R$ 151.800,00', color: 'bg-rose-500' },
];

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export default function HomePage() {
  return (
    <div className="space-y-10 animate-fade-in">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-8 md:p-12">
        {/* Pattern decorativo */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-blue-600 rounded-xl">
              <Building2 size={32} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-white">
                Portal de Compras
              </h1>
              <p className="text-blue-200 text-lg">
                Instituto de Gestão e Valorização da Educação
              </p>
            </div>
          </div>

          <p className="text-slate-300 text-lg max-w-2xl mb-8">
            Sistema integrado para gestão de processos de compras, validação de 
            fornecedores e liberação de pagamentos com total conformidade.
          </p>

          {/* SM Base */}
          <div className="inline-flex items-center gap-3 px-5 py-3 bg-white/10 backdrop-blur rounded-xl">
            <div className="text-center">
              <p className="text-sm text-slate-400">Salário Mínimo Base</p>
              <p className="text-2xl font-bold text-white">
                {formatCurrency(SALARIO_MINIMO)}
              </p>
            </div>
            <div className="w-px h-10 bg-white/20" />
            <div className="text-center">
              <p className="text-sm text-slate-400">Referência</p>
              <p className="text-2xl font-bold text-white">2026</p>
            </div>
          </div>
        </div>
      </section>

      {/* Módulos */}
      <section>
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Módulos do Sistema</h2>
          <p className="text-slate-600 mt-1">Selecione um módulo para começar</p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {modulos.map((modulo, index) => {
            const Icon = modulo.icon;
            
            return (
              <Link
                key={modulo.href}
                href={modulo.href}
                className="group block"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <Card
                  hover
                  padding="none"
                  className="h-full overflow-hidden animate-slide-up"
                >
                  {/* Header com gradiente */}
                  <div className={`p-6 bg-gradient-to-br ${modulo.gradient} text-white`}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-3 bg-white/20 rounded-xl">
                        <Icon size={28} />
                      </div>
                      <ArrowRight
                        size={24}
                        className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300"
                      />
                    </div>
                    <h3 className="text-xl font-bold">{modulo.title}</h3>
                  </div>

                  {/* Conteúdo */}
                  <div className="p-6">
                    <p className="text-slate-600 text-sm mb-4">
                      {modulo.description}
                    </p>

                    <ul className="space-y-2">
                      {modulo.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm">
                          <CheckCircle size={16} className={`flex-shrink-0 mt-0.5 ${modulo.textColor}`} />
                          <span className="text-slate-600">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Faixas de Modalidade */}
      <section>
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Faixas de Modalidade</h2>
          <p className="text-slate-600 mt-1">
            Referência para classificação de compras por valor em Salários Mínimos
          </p>
        </div>

        <Card padding="lg">
          {/* Barra visual */}
          <div className="mb-6">
            <div className="h-4 rounded-full overflow-hidden flex">
              {faixas.map((faixa) => (
                <div key={faixa.nome} className={`flex-1 ${faixa.color}`} />
              ))}
            </div>
          </div>

          {/* Grid de faixas */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {faixas.map((faixa) => (
              <div
                key={faixa.nome}
                className="p-4 rounded-lg bg-slate-50 border border-slate-100"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-3 h-3 rounded-full ${faixa.color}`} />
                  <span className="font-semibold text-slate-900">{faixa.nome}</span>
                </div>
                <p className="text-lg font-bold text-slate-700">{faixa.faixa}</p>
                <p className="text-sm text-slate-500">{faixa.valor}</p>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* Quick Stats */}
      <section>
        <div className="grid gap-6 md:grid-cols-3">
          <StatCard
            label="Valor Base SM"
            value={formatCurrency(SALARIO_MINIMO)}
            subtext="Salário Mínimo Nacional"
            icon={<TrendingUp size={24} />}
          />
          <StatCard
            label="Limite Pequeno Valor"
            value={formatCurrency(SALARIO_MINIMO * 2)}
            subtext="Até 2 SM"
            icon={<Clock size={24} />}
          />
          <StatCard
            label="Limite Simplificado"
            value={formatCurrency(SALARIO_MINIMO * 10)}
            subtext="Até 10 SM"
            icon={<CheckCircle size={24} />}
          />
        </div>
      </section>
    </div>
  );
}
