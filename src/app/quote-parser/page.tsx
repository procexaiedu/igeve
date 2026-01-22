'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FileText,
    Upload,
    X,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Building2,
    Package,
    Calendar,
    CreditCard,
    Truck,
    FileCheck,
    Percent,
    Copy,
    Download,
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
    parseQuote,
    type QuoteParserRequest,
    type QuoteParserResponse,
    type QuoteItem,
} from '../actions/quoteParser';

export default function QuoteParserPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<QuoteParserResponse | null>(null);
    const [dragActive, setDragActive] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [fornecedor, setFornecedor] = useState('');

    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const droppedFile = e.dataTransfer.files[0];
            if (droppedFile.type === 'application/pdf' || droppedFile.type.startsWith('image/')) {
                setFile(droppedFile);
            }
        }
    }, []);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) return;

        setIsLoading(true);
        setResult(null);

        try {
            // Convert file to base64
            const base64 = await new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => {
                    const result = reader.result as string;
                    const base64Data = result.split(',')[1];
                    resolve(base64Data);
                };
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });

            const request: QuoteParserRequest = {
                quote_id: `QT-${Date.now()}`,
                fornecedor: fornecedor || file.name.replace(/\.[^/.]+$/, ''),
                file_base64: base64,
                file_type: file.type,
            };

            const response = await parseQuote(request);
            setResult(response);
        } catch (error) {
            console.error('Erro:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const clearFile = () => {
        setFile(null);
        setResult(null);
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        }).format(value);
    };

    const getConfidenceColor = (confidence: number) => {
        if (confidence >= 90) return 'text-emerald-600 bg-emerald-100';
        if (confidence >= 70) return 'text-amber-600 bg-amber-100';
        return 'text-rose-600 bg-rose-100';
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl shadow-lg">
                        <FileText className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            Leitor de Orçamentos
                        </h1>
                        <p className="text-slate-500">
                            Extraia dados automaticamente de PDFs e imagens
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                {/* Upload Form */}
                <Card>
                    <CardHeader>
                        <h2 className="text-lg font-semibold flex items-center gap-2">
                            <Upload className="w-5 h-5 text-blue-600" />
                            Upload de Orçamento
                        </h2>
                        <p className="text-sm text-slate-500">
                            Arraste um PDF ou imagem do orçamento
                        </p>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Dropzone */}
                            <div
                                className={`
                  relative border-2 border-dashed rounded-xl p-8 text-center transition-all
                  ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-slate-300 hover:border-slate-400'}
                  ${file ? 'bg-slate-50' : ''}
                `}
                                onDragEnter={handleDrag}
                                onDragLeave={handleDrag}
                                onDragOver={handleDrag}
                                onDrop={handleDrop}
                            >
                                {file ? (
                                    <div className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-3 bg-blue-100 rounded-lg">
                                                <FileText className="w-6 h-6 text-blue-600" />
                                            </div>
                                            <div className="text-left">
                                                <p className="font-medium text-slate-900 truncate max-w-[200px]">
                                                    {file.name}
                                                </p>
                                                <p className="text-sm text-slate-500">
                                                    {(file.size / 1024).toFixed(1)} KB
                                                </p>
                                            </div>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={clearFile}
                                        >
                                            <X className="w-4 h-4" />
                                        </Button>
                                    </div>
                                ) : (
                                    <>
                                        <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                                        <p className="text-slate-600 mb-2">
                                            Arraste o arquivo aqui ou
                                        </p>
                                        <label className="btn btn-outline btn-sm cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-slate-300 text-slate-700 hover:bg-slate-50">
                                            Escolher arquivo
                                            <input
                                                type="file"
                                                accept=".pdf,image/*"
                                                onChange={handleFileChange}
                                                className="hidden"
                                            />
                                        </label>
                                        <p className="text-xs text-slate-400 mt-3">
                                            PDF, PNG, JPG até 10MB
                                        </p>
                                    </>
                                )}
                            </div>

                            <Input
                                label="Nome do Fornecedor (opcional)"
                                value={fornecedor}
                                onChange={(e) => setFornecedor(e.target.value)}
                                placeholder="Será detectado automaticamente se vazio"
                                leftIcon={<Building2 className="w-4 h-4" />}
                            />

                            <Button
                                type="submit"
                                variant="accent"
                                size="lg"
                                className="w-full"
                                disabled={isLoading || !file}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Processando documento...
                                    </>
                                ) : (
                                    <>
                                        <FileCheck className="w-4 h-4" />
                                        Extrair Dados
                                    </>
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* How it works */}
                <div className="space-y-4">
                    <Card className="bg-gradient-to-br from-slate-50 to-slate-100">
                        <CardContent className="py-5">
                            <h3 className="font-semibold text-slate-900 mb-4">Como funciona</h3>
                            <div className="space-y-4">
                                <div className="flex gap-3">
                                    <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-medium flex-shrink-0">1</span>
                                    <div>
                                        <p className="font-medium text-slate-800">Faça upload do orçamento</p>
                                        <p className="text-sm text-slate-500">PDF ou imagem escaneada</p>
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-medium flex-shrink-0">2</span>
                                    <div>
                                        <p className="font-medium text-slate-800">IA analisa o documento</p>
                                        <p className="text-sm text-slate-500">GPT-4 Vision extrai os dados</p>
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-medium flex-shrink-0">3</span>
                                    <div>
                                        <p className="font-medium text-slate-800">Dados estruturados</p>
                                        <p className="text-sm text-slate-500">Itens, valores, condições prontos para uso</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
                        <CardContent className="py-5">
                            <div className="flex gap-3">
                                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                                <div>
                                    <h4 className="font-medium text-amber-900">Dica</h4>
                                    <p className="text-sm text-amber-700 mt-1">
                                        Para melhor precisão, use PDFs bem formatados. Orçamentos escaneados podem ter menor taxa de extração.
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
                        {/* Status Header */}
                        <Card className={`border-2 ${result.status === 'processado' ? 'border-emerald-200 bg-emerald-50/50' : 'border-rose-200 bg-rose-50/50'}`}>
                            <CardContent className="py-5">
                                <div className="flex items-center justify-between flex-wrap gap-4">
                                    <div className="flex items-center gap-3">
                                        {result.status === 'processado' ? (
                                            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                                        ) : (
                                            <AlertCircle className="w-6 h-6 text-rose-600" />
                                        )}
                                        <div>
                                            <h3 className="font-semibold text-slate-900">
                                                {result.resumo.fornecedor}
                                            </h3>
                                            <p className="text-sm text-slate-500">
                                                {result.resumo.total_itens} itens • {formatCurrency(result.resumo.valor_total)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className={`px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-1.5 ${getConfidenceColor(result.confianca)}`}>
                                            <Percent className="w-4 h-4" />
                                            {result.confianca}% confiança
                                        </div>
                                        <StatusBadge
                                            variant={result.status === 'processado' ? 'success' : 'danger'}
                                        >
                                            {result.status === 'processado' ? 'Processado' : 'Erro'}
                                        </StatusBadge>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Supplier Info */}
                        <Card>
                            <CardHeader>
                                <h3 className="font-semibold flex items-center gap-2">
                                    <Building2 className="w-5 h-5 text-slate-600" />
                                    Dados do Fornecedor
                                </h3>
                            </CardHeader>
                            <CardContent>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-slate-500">Razão Social</p>
                                        <p className="font-medium">{result.dados_extraidos.fornecedor.razao_social}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-slate-500">CNPJ</p>
                                        <p className="font-medium">{result.dados_extraidos.fornecedor.cnpj}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-slate-500">Telefone</p>
                                        <p className="font-medium">{result.dados_extraidos.fornecedor.telefone}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-slate-500">Email</p>
                                        <p className="font-medium">{result.dados_extraidos.fornecedor.email}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Items Table */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <h3 className="font-semibold flex items-center gap-2">
                                        <Package className="w-5 h-5 text-blue-600" />
                                        Itens do Orçamento
                                    </h3>
                                    <Button variant="ghost" size="sm">
                                        <Copy className="w-4 h-4 mr-1" />
                                        Copiar
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-slate-200">
                                                <th className="text-left py-3 px-4 font-medium text-slate-500">#</th>
                                                <th className="text-left py-3 px-4 font-medium text-slate-500">Descrição</th>
                                                <th className="text-center py-3 px-4 font-medium text-slate-500">Qtd</th>
                                                <th className="text-center py-3 px-4 font-medium text-slate-500">Un</th>
                                                <th className="text-right py-3 px-4 font-medium text-slate-500">Unitário</th>
                                                <th className="text-right py-3 px-4 font-medium text-slate-500">Total</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {result.dados_extraidos.itens.map((item: QuoteItem) => (
                                                <tr key={item.linha} className="border-b border-slate-100 hover:bg-slate-50">
                                                    <td className="py-3 px-4 text-slate-400">{item.linha}</td>
                                                    <td className="py-3 px-4">
                                                        <p className="font-medium text-slate-900">{item.descricao}</p>
                                                        {item.codigo && (
                                                            <p className="text-xs text-slate-400">Cód: {item.codigo}</p>
                                                        )}
                                                    </td>
                                                    <td className="py-3 px-4 text-center">{item.quantidade}</td>
                                                    <td className="py-3 px-4 text-center">{item.unidade}</td>
                                                    <td className="py-3 px-4 text-right">{formatCurrency(item.valor_unitario)}</td>
                                                    <td className="py-3 px-4 text-right font-medium">{formatCurrency(item.valor_total)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                        <tfoot>
                                            <tr className="bg-slate-50">
                                                <td colSpan={5} className="py-3 px-4 text-right font-semibold">Total Geral</td>
                                                <td className="py-3 px-4 text-right font-bold text-lg">
                                                    {formatCurrency(result.dados_extraidos.totais.total_geral)}
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Conditions */}
                        <Card>
                            <CardHeader>
                                <h3 className="font-semibold flex items-center gap-2">
                                    <FileCheck className="w-5 h-5 text-emerald-600" />
                                    Condições Comerciais
                                </h3>
                            </CardHeader>
                            <CardContent>
                                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                                    <div className="p-4 bg-slate-50 rounded-xl">
                                        <div className="flex items-center gap-2 text-slate-500 mb-1">
                                            <Truck className="w-4 h-4" />
                                            <span className="text-sm">Prazo de Entrega</span>
                                        </div>
                                        <p className="font-semibold text-slate-900">
                                            {result.dados_extraidos.condicoes.prazo_entrega}
                                        </p>
                                    </div>
                                    <div className="p-4 bg-slate-50 rounded-xl">
                                        <div className="flex items-center gap-2 text-slate-500 mb-1">
                                            <Calendar className="w-4 h-4" />
                                            <span className="text-sm">Validade</span>
                                        </div>
                                        <p className="font-semibold text-slate-900">
                                            {result.dados_extraidos.condicoes.validade_orcamento}
                                        </p>
                                    </div>
                                    <div className="p-4 bg-slate-50 rounded-xl">
                                        <div className="flex items-center gap-2 text-slate-500 mb-1">
                                            <CreditCard className="w-4 h-4" />
                                            <span className="text-sm">Pagamento</span>
                                        </div>
                                        <p className="font-semibold text-slate-900">
                                            {result.dados_extraidos.condicoes.condicao_pagamento}
                                        </p>
                                    </div>
                                    <div className="p-4 bg-slate-50 rounded-xl">
                                        <div className="flex items-center gap-2 text-slate-500 mb-1">
                                            <Truck className="w-4 h-4" />
                                            <span className="text-sm">Frete</span>
                                        </div>
                                        <p className="font-semibold text-slate-900">
                                            {result.dados_extraidos.condicoes.frete.incluso
                                                ? 'Incluso'
                                                : formatCurrency(result.dados_extraidos.condicoes.frete.valor)}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Actions */}
                        <div className="flex gap-4 justify-end">
                            <Button variant="outline" onClick={clearFile}>
                                Novo Upload
                            </Button>
                            <Button variant="accent">
                                <Download className="w-4 h-4 mr-1" />
                                Adicionar ao Comparador
                            </Button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
