'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search,
    MapPin,
    Package,
    TrendingDown,
    Building2,
    Phone,
    Mail,
    Globe,
    Star,
    AlertCircle,
    CheckCircle2,
    ArrowRight,
    Loader2,
    Sparkles,
    Target,
    Users,
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
    pesquisaMercado,
    type MarketIntelligenceRequest,
    type MarketIntelligenceResponse,
    type PriceBenchmarkResult,
    type SupplierResult,
} from '../actions/pesquisaMercado';

export default function InteligenciaMercadoPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<MarketIntelligenceResponse | null>(null);

    const [formData, setFormData] = useState<MarketIntelligenceRequest>({
        item_name: '',
        item_description: '',
        quantity: 1,
        unit: 'un',
        location: 'São Paulo, SP',
        urgency: 'normal',
        requester: '',
        department: '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setResult(null);

        try {
            const response = await pesquisaMercado(formData);
            setResult(response);
        } catch (error) {
            console.error('Erro:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name === 'quantity' ? parseInt(value) || 1 : value,
        }));
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl shadow-lg">
                        <Sparkles className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            Inteligência de Mercado
                        </h1>
                        <p className="text-slate-500">
                            Benchmark de preços e descoberta de fornecedores com IA
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                {/* Form */}
                <Card>
                    <CardHeader
                        title="Nova Pesquisa"
                        subtitle="Descreva o item ou serviço para análise de mercado"
                        icon={<Search className="w-5 h-5 text-violet-600" />}
                    />
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <Input
                                label="Nome do Item/Serviço"
                                name="item_name"
                                value={formData.item_name}
                                onChange={handleInputChange}
                                placeholder="Ex: Toner HP 85A, Manutenção de ar condicionado..."
                                required
                            />

                            <Textarea
                                label="Descrição (opcional)"
                                name="item_description"
                                value={formData.item_description}
                                onChange={handleInputChange}
                                placeholder="Detalhes adicionais, especificações técnicas..."
                                rows={3}
                            />

                            <div className="grid grid-cols-2 gap-4">
                                <Input
                                    label="Quantidade"
                                    name="quantity"
                                    type="number"
                                    min={1}
                                    value={formData.quantity}
                                    onChange={handleInputChange}
                                    required
                                />
                                <Select
                                    label="Unidade"
                                    value={formData.unit}
                                    onChange={(value) => setFormData(prev => ({ ...prev, unit: value }))}
                                    options={[
                                        { value: 'un', label: 'Unidade' },
                                        { value: 'cx', label: 'Caixa' },
                                        { value: 'pct', label: 'Pacote' },
                                        { value: 'kg', label: 'Quilograma' },
                                        { value: 'lt', label: 'Litro' },
                                        { value: 'serv', label: 'Serviço' },
                                    ]}
                                />
                            </div>

                            <Input
                                label="Localização"
                                name="location"
                                value={formData.location}
                                onChange={handleInputChange}
                                placeholder="Cidade, Estado"
                                leftIcon={<MapPin className="w-4 h-4" />}
                                required
                            />

                            <Select
                                label="Urgência"
                                value={formData.urgency}
                                onChange={(value) => setFormData(prev => ({ ...prev, urgency: value as 'normal' | 'urgente' }))}
                                options={[
                                    { value: 'normal', label: 'Normal' },
                                    { value: 'urgente', label: 'Urgente' },
                                ]}
                            />

                            <Button
                                type="submit"
                                variant="accent"
                                size="lg"
                                className="w-full"
                                disabled={isLoading || !formData.item_name}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Analisando mercado...
                                    </>
                                ) : (
                                    <>
                                        <Search className="w-4 h-4" />
                                        Pesquisar
                                    </>
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Info Cards */}
                <div className="space-y-4">
                    <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
                        <CardContent className="py-5">
                            <div className="flex gap-4">
                                <div className="p-3 bg-blue-100 rounded-xl">
                                    <Target className="w-6 h-6 text-blue-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-blue-900">Benchmark de Preços</h3>
                                    <p className="text-sm text-blue-700 mt-1">
                                        Para produtos comuns (toner, papel, eletrônicos), buscamos preços em tempo real no Google Shopping, Mercado Livre e Amazon.
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200">
                        <CardContent className="py-5">
                            <div className="flex gap-4">
                                <div className="p-3 bg-emerald-100 rounded-xl">
                                    <Users className="w-6 h-6 text-emerald-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-emerald-900">Descoberta de Fornecedores</h3>
                                    <p className="text-sm text-emerald-700 mt-1">
                                        Para serviços e produtos específicos, encontramos fornecedores qualificados na sua região com avaliações e contatos.
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
                        <CardContent className="py-5">
                            <div className="flex gap-4">
                                <div className="p-3 bg-amber-100 rounded-xl">
                                    <TrendingDown className="w-6 h-6 text-amber-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-amber-900">Argumentos de Negociação</h3>
                                    <p className="text-sm text-amber-700 mt-1">
                                        Receba dados concretos para negociar melhor: preço alvo, média de mercado e potencial de economia.
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Results */}
            <AnimatePresence mode="wait">
                {result && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-6"
                    >
                        {/* Result Header */}
                        <Card className={`border-2 ${result.success ? 'border-emerald-200 bg-emerald-50/50' : 'border-rose-200 bg-rose-50/50'}`}>
                            <CardContent className="py-5">
                                <div className="flex items-center justify-between flex-wrap gap-4">
                                    <div className="flex items-center gap-3">
                                        {result.success ? (
                                            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                                        ) : (
                                            <AlertCircle className="w-6 h-6 text-rose-600" />
                                        )}
                                        <div>
                                            <h3 className="font-semibold text-slate-900">{result.tipo_analise}</h3>
                                            <p className="text-sm text-slate-500">
                                                Pedido: {result.pedido.id}
                                            </p>
                                        </div>
                                    </div>
                                    <StatusBadge variant={result.pedido.estrategia === 'price_benchmark' ? 'info' : 'success'}>
                                        {result.pedido.estrategia === 'price_benchmark' ? 'Benchmark' : 'Fornecedores'}
                                    </StatusBadge>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Price Benchmark Results */}
                        {result.pedido.estrategia === 'price_benchmark' && result.resultado.resultados && (
                            <>
                                {/* Analysis Summary */}
                                {result.resultado.analise && (
                                    <Card>
                                        <CardHeader
                                            title="Análise de Preços"
                                            icon={<TrendingDown className="w-5 h-5 text-emerald-600" />}
                                        />
                                        <CardContent>
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                <div className="p-4 bg-slate-50 rounded-xl text-center">
                                                    <p className="text-sm text-slate-500">Mínimo</p>
                                                    <p className="text-xl font-bold text-emerald-600">
                                                        R$ {result.resultado.analise.preco_minimo.toFixed(2)}
                                                    </p>
                                                </div>
                                                <div className="p-4 bg-slate-50 rounded-xl text-center">
                                                    <p className="text-sm text-slate-500">Médio</p>
                                                    <p className="text-xl font-bold text-slate-700">
                                                        R$ {result.resultado.analise.preco_medio.toFixed(2)}
                                                    </p>
                                                </div>
                                                <div className="p-4 bg-slate-50 rounded-xl text-center">
                                                    <p className="text-sm text-slate-500">Máximo</p>
                                                    <p className="text-xl font-bold text-rose-600">
                                                        R$ {result.resultado.analise.preco_maximo.toFixed(2)}
                                                    </p>
                                                </div>
                                                <div className="p-4 bg-violet-100 rounded-xl text-center border-2 border-violet-300">
                                                    <p className="text-sm text-violet-600 font-medium">Preço Alvo</p>
                                                    <p className="text-xl font-bold text-violet-700">
                                                        R$ {result.resultado.analise.preco_alvo_recomendado.toFixed(2)}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Negotiation Arguments */}
                                            {result.resultado.argumentos_negociacao && (
                                                <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                                                    <h4 className="font-medium text-amber-900 mb-3">
                                                        💡 Argumentos para Negociação
                                                    </h4>
                                                    <ul className="space-y-2">
                                                        {result.resultado.argumentos_negociacao.map((arg, i) => (
                                                            <li key={i} className="flex items-start gap-2 text-sm text-amber-800">
                                                                <ArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                                                {arg}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                )}

                                {/* Price Results */}
                                <Card>
                                    <CardHeader
                                        title="Preços Encontrados"
                                        icon={<Package className="w-5 h-5 text-blue-600" />}
                                    />
                                    <CardContent>
                                        <div className="space-y-3">
                                            {result.resultado.resultados.map((item: PriceBenchmarkResult, i: number) => (
                                                <div
                                                    key={i}
                                                    className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors"
                                                >
                                                    <div className="flex-1">
                                                        <p className="font-medium text-slate-900">{item.produto}</p>
                                                        <div className="flex items-center gap-3 mt-1 text-sm text-slate-500">
                                                            <span>{item.vendedor}</span>
                                                            <span className="flex items-center gap-1">
                                                                <Star className="w-3 h-3 text-amber-500" />
                                                                {item.avaliacao}
                                                            </span>
                                                            {item.frete_estimado === 0 && (
                                                                <span className="text-emerald-600 font-medium">Frete Grátis</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-lg font-bold text-slate-900">
                                                            R$ {item.preco_unitario.toFixed(2)}
                                                        </p>
                                                        {item.frete_estimado > 0 && (
                                                            <p className="text-xs text-slate-500">
                                                                + R$ {item.frete_estimado.toFixed(2)} frete
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            </>
                        )}

                        {/* Supplier Discovery Results */}
                        {result.pedido.estrategia === 'supplier_discovery' && result.resultado.fornecedores && (
                            <Card>
                                <CardHeader
                                    title="Fornecedores Encontrados"
                                    subtitle={`${result.resultado.total_encontrados} encontrados na região`}
                                    icon={<Building2 className="w-5 h-5 text-emerald-600" />}
                                />
                                <CardContent>
                                    <div className="space-y-4">
                                        {result.resultado.fornecedores.map((supplier: SupplierResult, i: number) => (
                                            <div
                                                key={i}
                                                className="p-5 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors"
                                            >
                                                <div className="flex items-start justify-between gap-4">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-3">
                                                            <h4 className="font-semibold text-slate-900">
                                                                {supplier.nome}
                                                            </h4>
                                                            <div className="flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-medium">
                                                                Score: {supplier.score_recomendacao}
                                                            </div>
                                                        </div>
                                                        <p className="text-sm text-slate-500 mt-1 flex items-center gap-2">
                                                            <MapPin className="w-3 h-3" />
                                                            {supplier.endereco}
                                                            <span className="text-slate-400">•</span>
                                                            {supplier.distancia_km} km
                                                        </p>

                                                        {/* Contact Info */}
                                                        <div className="flex flex-wrap gap-4 mt-3 text-sm">
                                                            <a
                                                                href={`tel:${supplier.telefone}`}
                                                                className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700"
                                                            >
                                                                <Phone className="w-4 h-4" />
                                                                {supplier.telefone}
                                                            </a>
                                                            {supplier.email && (
                                                                <a
                                                                    href={`mailto:${supplier.email}`}
                                                                    className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700"
                                                                >
                                                                    <Mail className="w-4 h-4" />
                                                                    {supplier.email}
                                                                </a>
                                                            )}
                                                            {supplier.website && (
                                                                <a
                                                                    href={`https://${supplier.website}`}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700"
                                                                >
                                                                    <Globe className="w-4 h-4" />
                                                                    Site
                                                                </a>
                                                            )}
                                                        </div>

                                                        {/* Specialties */}
                                                        <div className="flex flex-wrap gap-2 mt-3">
                                                            {supplier.especialidades.map((esp, j) => (
                                                                <span
                                                                    key={j}
                                                                    className="px-2 py-1 bg-slate-200 text-slate-700 rounded text-xs"
                                                                >
                                                                    {esp}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>

                                                    {/* Rating */}
                                                    <div className="text-right">
                                                        <div className="flex items-center gap-1 text-amber-500">
                                                            <Star className="w-5 h-5 fill-current" />
                                                            <span className="font-bold text-lg text-slate-900">
                                                                {supplier.avaliacao}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-slate-500">
                                                            {supplier.num_avaliacoes} avaliações
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Next Steps */}
                                    {result.resultado.proximos_passos && (
                                        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                                            <h4 className="font-medium text-blue-900 mb-3">
                                                📋 Próximos Passos
                                            </h4>
                                            <ul className="space-y-2">
                                                {result.resultado.proximos_passos.map((step: string, i: number) => (
                                                    <li key={i} className="flex items-center gap-2 text-sm text-blue-800">
                                                        <span className="w-5 h-5 rounded-full bg-blue-200 text-blue-700 flex items-center justify-center text-xs font-medium">
                                                            {i + 1}
                                                        </span>
                                                        {step}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        )}

                        {/* Action */}
                        <Card className="bg-slate-900 text-white">
                            <CardContent className="py-5">
                                <div className="flex items-center justify-between flex-wrap gap-4">
                                    <div>
                                        <h4 className="font-semibold">Ação Recomendada</h4>
                                        <p className="text-slate-300 text-sm mt-1">{result.acao_recomendada}</p>
                                    </div>
                                    <Button variant="accent" onClick={() => setResult(null)}>
                                        Nova Pesquisa
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
