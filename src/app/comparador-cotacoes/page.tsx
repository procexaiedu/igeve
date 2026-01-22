'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Scale,
    Plus,
    Trash2,
    Trophy,
    TrendingDown,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Building2,
    Package,
    ArrowRight,
    Star,
    Sparkles,
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

import {
    compararCotacoes,
    type CompareQuotesRequest,
    type QuoteInput,
    type CompareQuotesResponse,
} from '../actions/compararCotacoes';

interface QuoteFormData extends QuoteInput {
    id: string;
}

const emptyItem = {
    descricao: '',
    quantidade: 1,
    valor_unitario: 0,
    valor_total: 0,
};

const createEmptyQuote = (): QuoteFormData => ({
    id: `quote-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    fornecedor: '',
    itens: [{ ...emptyItem }],
    frete: 0,
    prazo_entrega: '',
    condicao_pagamento: '',
});

export default function ComparadorCotacoesPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<CompareQuotesResponse | null>(null);
    const [quotes, setQuotes] = useState<QuoteFormData[]>([
        createEmptyQuote(),
        createEmptyQuote(),
    ]);

    const addQuote = () => {
        setQuotes([...quotes, createEmptyQuote()]);
    };

    const removeQuote = (id: string) => {
        if (quotes.length <= 2) return;
        setQuotes(quotes.filter((q) => q.id !== id));
    };

    const updateQuote = (id: string, field: keyof QuoteInput, value: string | number) => {
        setQuotes(
            quotes.map((q) =>
                q.id === id ? { ...q, [field]: value } : q
            )
        );
    };

    const addItem = (quoteId: string) => {
        setQuotes(
            quotes.map((q) =>
                q.id === quoteId
                    ? { ...q, itens: [...q.itens, { ...emptyItem }] }
                    : q
            )
        );
    };

    const removeItem = (quoteId: string, itemIndex: number) => {
        setQuotes(
            quotes.map((q) =>
                q.id === quoteId && q.itens.length > 1
                    ? { ...q, itens: q.itens.filter((_, i) => i !== itemIndex) }
                    : q
            )
        );
    };

    const updateItem = (
        quoteId: string,
        itemIndex: number,
        field: string,
        value: string | number
    ) => {
        setQuotes(
            quotes.map((q) => {
                if (q.id !== quoteId) return q;
                const newItens = [...q.itens];
                newItens[itemIndex] = { ...newItens[itemIndex], [field]: value };
                // Auto-calculate total
                if (field === 'quantidade' || field === 'valor_unitario') {
                    newItens[itemIndex].valor_total =
                        newItens[itemIndex].quantidade * newItens[itemIndex].valor_unitario;
                }
                return { ...q, itens: newItens };
            })
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setResult(null);

        try {
            const request: CompareQuotesRequest = {
                pedido_id: `PED-${Date.now()}`,
                quotes: quotes.map(({ id: _, ...q }) => q), // eslint-disable-line @typescript-eslint/no-unused-vars
            };

            const response = await compararCotacoes(request);
            setResult(response);
        } catch (error) {
            console.error('Erro:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        }).format(value);
    };

    const isFormValid = quotes.every(
        (q) =>
            q.fornecedor.trim() !== '' &&
            q.itens.every((i) => i.descricao.trim() !== '' && i.valor_total > 0)
    );

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl shadow-lg">
                        <Scale className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            Comparador de Cotações
                        </h1>
                        <p className="text-slate-500">
                            Gere mapas de cotação com recomendação automática
                        </p>
                    </div>
                </div>
            </div>

            {!result ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Quotes Grid */}
                    <div className="grid gap-6">
                        {quotes.map((quote, quoteIndex) => (
                            <Card key={quote.id}>
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <h3 className="font-semibold flex items-center gap-2">
                                            <Building2 className="w-5 h-5 text-slate-600" />
                                            Cotação {quoteIndex + 1}
                                        </h3>
                                        {quotes.length > 2 && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => removeQuote(quote.id)}
                                                className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        )}
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-5">
                                    {/* Supplier Info */}
                                    <div className="grid md:grid-cols-3 gap-4">
                                        <Input
                                            label="Fornecedor"
                                            value={quote.fornecedor}
                                            onChange={(e) => updateQuote(quote.id, 'fornecedor', e.target.value)}
                                            placeholder="Nome da empresa"
                                            required
                                        />
                                        <Input
                                            label="Prazo de Entrega"
                                            value={quote.prazo_entrega}
                                            onChange={(e) => updateQuote(quote.id, 'prazo_entrega', e.target.value)}
                                            placeholder="Ex: 5 dias úteis"
                                        />
                                        <Input
                                            label="Condição de Pagamento"
                                            value={quote.condicao_pagamento}
                                            onChange={(e) => updateQuote(quote.id, 'condicao_pagamento', e.target.value)}
                                            placeholder="Ex: 28 dias"
                                        />
                                    </div>

                                    {/* Items */}
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-medium text-slate-700 flex items-center gap-2">
                                                <Package className="w-4 h-4" />
                                                Itens
                                            </p>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => addItem(quote.id)}
                                            >
                                                <Plus className="w-4 h-4 mr-1" />
                                                Adicionar Item
                                            </Button>
                                        </div>

                                        <div className="space-y-2">
                                            {quote.itens.map((item, itemIndex) => (
                                                <div
                                                    key={itemIndex}
                                                    className="grid grid-cols-12 gap-3 p-3 bg-slate-50 rounded-lg items-end"
                                                >
                                                    <div className="col-span-5">
                                                        <label className="text-xs text-slate-500 mb-1 block">Descrição</label>
                                                        <input
                                                            type="text"
                                                            value={item.descricao}
                                                            onChange={(e) => updateItem(quote.id, itemIndex, 'descricao', e.target.value)}
                                                            placeholder="Nome do item"
                                                            className="input-base text-sm"
                                                            required
                                                        />
                                                    </div>
                                                    <div className="col-span-2">
                                                        <label className="text-xs text-slate-500 mb-1 block">Qtd</label>
                                                        <input
                                                            type="number"
                                                            min={1}
                                                            value={item.quantidade}
                                                            onChange={(e) => updateItem(quote.id, itemIndex, 'quantidade', parseInt(e.target.value) || 1)}
                                                            className="input-base text-sm"
                                                        />
                                                    </div>
                                                    <div className="col-span-2">
                                                        <label className="text-xs text-slate-500 mb-1 block">Unitário</label>
                                                        <input
                                                            type="number"
                                                            min={0}
                                                            step={0.01}
                                                            value={item.valor_unitario}
                                                            onChange={(e) => updateItem(quote.id, itemIndex, 'valor_unitario', parseFloat(e.target.value) || 0)}
                                                            className="input-base text-sm"
                                                        />
                                                    </div>
                                                    <div className="col-span-2">
                                                        <label className="text-xs text-slate-500 mb-1 block">Total</label>
                                                        <input
                                                            type="text"
                                                            value={formatCurrency(item.valor_total)}
                                                            readOnly
                                                            className="input-base text-sm bg-slate-100"
                                                        />
                                                    </div>
                                                    <div className="col-span-1 flex justify-center">
                                                        {quote.itens.length > 1 && (
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => removeItem(quote.id, itemIndex)}
                                                                className="text-slate-400 hover:text-rose-600"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Frete */}
                                    <div className="flex items-center gap-4 pt-2 border-t border-slate-200">
                                        <div className="w-48">
                                            <Input
                                                label="Frete"
                                                type="number"
                                                min={0}
                                                step={0.01}
                                                value={quote.frete}
                                                onChange={(e) => updateQuote(quote.id, 'frete', parseFloat(e.target.value) || 0)}
                                            />
                                        </div>
                                        <div className="flex-1 text-right">
                                            <p className="text-sm text-slate-500">Total da Cotação</p>
                                            <p className="text-xl font-bold text-slate-900">
                                                {formatCurrency(
                                                    quote.itens.reduce((sum, i) => sum + i.valor_total, 0) + quote.frete
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between">
                        <Button type="button" variant="outline" onClick={addQuote}>
                            <Plus className="w-4 h-4 mr-1" />
                            Adicionar Cotação
                        </Button>

                        <Button
                            type="submit"
                            variant="accent"
                            size="lg"
                            disabled={isLoading || !isFormValid}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Comparando...
                                </>
                            ) : (
                                <>
                                    <Scale className="w-4 h-4" />
                                    Comparar Cotações
                                </>
                            )}
                        </Button>
                    </div>
                </form>
            ) : (
                /* Results */
                <AnimatePresence mode="wait">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-6"
                    >
                        {/* Winner Card */}
                        <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-300">
                            <CardContent className="py-6">
                                <div className="flex items-center justify-between flex-wrap gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 bg-amber-100 rounded-xl">
                                            <Trophy className="w-8 h-8 text-amber-600" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-amber-700 font-medium">Fornecedor Recomendado</p>
                                            <h3 className="text-2xl font-bold text-amber-900">
                                                {result.resultado.recomendacao_compra.fornecedor_recomendado}
                                            </h3>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm text-amber-700">Economia vs. mais caro</p>
                                        <p className="text-2xl font-bold text-emerald-600">
                                            {formatCurrency(result.resultado.recomendacao_compra.economia_vs_mais_caro)}
                                        </p>
                                        <p className="text-sm text-emerald-600">
                                            (-{result.resultado.recomendacao_compra.economia_percentual.toFixed(1)}%)
                                        </p>
                                    </div>
                                </div>

                                <p className="mt-4 text-amber-800">
                                    {result.resultado.recomendacao_compra.justificativa}
                                </p>

                                {result.resultado.recomendacao_compra.ressalvas.length > 0 && (
                                    <div className="mt-4 p-3 bg-white/50 rounded-lg">
                                        <p className="text-sm font-medium text-amber-800 mb-2">Ressalvas:</p>
                                        <ul className="space-y-1">
                                            {result.resultado.recomendacao_compra.ressalvas.map((r, i) => (
                                                <li key={i} className="text-sm text-amber-700 flex items-center gap-2">
                                                    <AlertCircle className="w-3 h-3" />
                                                    {r}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Ranking */}
                        <Card>
                            <CardHeader>
                                <h3 className="font-semibold flex items-center gap-2">
                                    <Star className="w-5 h-5 text-amber-500" />
                                    Ranking de Fornecedores
                                </h3>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {result.resultado.ranking_final.map((rank) => (
                                        <div
                                            key={rank.posicao}
                                            className={`flex items-center gap-4 p-4 rounded-xl ${rank.posicao === 1
                                                ? 'bg-emerald-50 border-2 border-emerald-200'
                                                : 'bg-slate-50'
                                                }`}
                                        >
                                            <div
                                                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${rank.posicao === 1
                                                    ? 'bg-emerald-500 text-white'
                                                    : rank.posicao === 2
                                                        ? 'bg-slate-300 text-slate-700'
                                                        : 'bg-amber-200 text-amber-800'
                                                    }`}
                                            >
                                                {rank.posicao}
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-semibold text-slate-900">{rank.fornecedor}</p>
                                                <p className="text-sm text-slate-500">{rank.justificativa}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-2xl font-bold text-slate-900">{rank.score}</p>
                                                <p className="text-xs text-slate-500">pontos</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Totals Comparison */}
                        <Card>
                            <CardHeader>
                                <h3 className="font-semibold flex items-center gap-2">
                                    <TrendingDown className="w-5 h-5 text-blue-600" />
                                    Comparativo de Totais
                                </h3>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-slate-200">
                                                <th className="text-left py-3 px-4 font-medium text-slate-500">Fornecedor</th>
                                                <th className="text-right py-3 px-4 font-medium text-slate-500">Produtos</th>
                                                <th className="text-right py-3 px-4 font-medium text-slate-500">Frete</th>
                                                <th className="text-right py-3 px-4 font-medium text-slate-500">Total</th>
                                                <th className="text-center py-3 px-4 font-medium text-slate-500">Prazo</th>
                                                <th className="text-center py-3 px-4 font-medium text-slate-500">Pagamento</th>
                                                <th className="text-center py-3 px-4 font-medium text-slate-500">Score</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {result.resultado.totais_por_fornecedor.map((f) => {
                                                const isWinner = f.fornecedor === result.resultado.recomendacao_compra.fornecedor_recomendado;
                                                return (
                                                    <tr
                                                        key={f.fornecedor}
                                                        className={`border-b border-slate-100 ${isWinner ? 'bg-emerald-50' : ''}`}
                                                    >
                                                        <td className="py-3 px-4 font-medium">
                                                            <div className="flex items-center gap-2">
                                                                {isWinner && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                                                                {f.fornecedor}
                                                            </div>
                                                        </td>
                                                        <td className="py-3 px-4 text-right">{formatCurrency(f.subtotal_produtos)}</td>
                                                        <td className="py-3 px-4 text-right">{formatCurrency(f.frete)}</td>
                                                        <td className="py-3 px-4 text-right font-bold">{formatCurrency(f.total_geral)}</td>
                                                        <td className="py-3 px-4 text-center">{f.prazo_entrega || '-'}</td>
                                                        <td className="py-3 px-4 text-center">{f.condicao_pagamento || '-'}</td>
                                                        <td className="py-3 px-4 text-center">
                                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${f.score_geral >= 80
                                                                ? 'bg-emerald-100 text-emerald-700'
                                                                : f.score_geral >= 60
                                                                    ? 'bg-amber-100 text-amber-700'
                                                                    : 'bg-slate-100 text-slate-700'
                                                                }`}>
                                                                {f.score_geral}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Actions */}
                        <Card className="bg-slate-900 text-white">
                            <CardContent className="py-5">
                                <div className="flex items-center justify-between flex-wrap gap-4">
                                    <div>
                                        <h4 className="font-semibold flex items-center gap-2">
                                            <Sparkles className="w-5 h-5 text-amber-400" />
                                            Próximos Passos
                                        </h4>
                                        <ul className="mt-2 space-y-1">
                                            {result.acoes_sugeridas.slice(0, 3).map((acao, i) => (
                                                <li key={i} className="text-sm text-slate-300 flex items-center gap-2">
                                                    <ArrowRight className="w-3 h-3" />
                                                    {acao}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <Button
                                        variant="accent"
                                        onClick={() => {
                                            setResult(null);
                                            setQuotes([createEmptyQuote(), createEmptyQuote()]);
                                        }}
                                    >
                                        Nova Comparação
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </AnimatePresence>
            )}
        </div>
    );
}
