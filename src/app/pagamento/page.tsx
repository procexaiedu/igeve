'use client';

import { useState } from 'react';
import { CreditCard, Search, RotateCcw, CheckCircle, XCircle, Copy, Check } from 'lucide-react';
import { PageHeader } from '@/components/layout/Header';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { StatusGeralBadge } from '@/components/ui/StatusBadge';
import { InteractiveChecklist, DocumentItem, DocumentChecklist } from '@/components/dashboard/DocumentChecklist';
import { TramitacaoCard } from '@/components/dashboard/TramitacaoCard';
import {
  RecomendacaoBox,
  MotivoBloqueioBox,
  PendenciasList,
} from '@/components/dashboard/RecomendacaoBox';
import { validarPagamento } from '../actions/validarPagamento';
import type { PagamentoResponse } from '@/lib/types';

const checklistItems = [
  {
    id: 'nota_fiscal',
    label: 'Nota Fiscal',
    description: 'NF-e ou NFS-e devidamente emitida',
  },
  {
    id: 'orcamento',
    label: 'Orçamento/Proposta',
    description: 'Proposta comercial assinada pelo fornecedor',
  },
  {
    id: 'termo_recebimento',
    label: 'Termo de Recebimento',
    description: 'Atesto de recebimento do material/serviço',
  },
  {
    id: 'mapa_cotacoes',
    label: 'Mapa de Cotações',
    description: 'Comparativo de preços quando aplicável',
  },
  {
    id: 'cnds_validadas',
    label: 'CNDs Validadas',
    description: 'Certidões do fornecedor conferidas e válidas',
  },
];

export default function PagamentoPage() {
  // Form state
  const [processoId, setProcessoId] = useState('');
  const [termoReferencia, setTermoReferencia] = useState('');
  const [unidade, setUnidade] = useState('');
  const [valorTotal, setValorTotal] = useState('');
  const [checklist, setChecklist] = useState<Record<string, boolean>>({
    nota_fiscal: false,
    orcamento: false,
    termo_recebimento: false,
    mapa_cotacoes: false,
    cnds_validadas: false,
  });

  // UI state
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState<PagamentoResponse | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleValorChange = (value: string) => {
    const cleaned = value.replace(/[^\d,]/g, '');
    setValorTotal(cleaned);
  };

  const handleChecklistChange = (id: string, checked: boolean) => {
    setChecklist((prev) => ({ ...prev, [id]: checked }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validações básicas
    const hasAnyChecked = Object.values(checklist).some(Boolean);
    if (!hasAnyChecked) {
      setErro('Marque pelo menos um documento no checklist.');
      return;
    }

    setLoading(true);
    setErro(null);
    setResultado(null);

    try {
      const valorNumerico = parseFloat(valorTotal.replace(',', '.')) || 0;

      const response = await validarPagamento({
        processo_id: processoId || '',
        termo_referencia: termoReferencia,
        unidade,
        valor_total: valorNumerico,
        documentos_checklist: {
          nota_fiscal: checklist.nota_fiscal,
          orcamento: checklist.orcamento,
          termo_recebimento: checklist.termo_recebimento,
          mapa_cotacoes: checklist.mapa_cotacoes,
          cnds_validadas: checklist.cnds_validadas,
        },
      });

      setResultado(response);
    } catch {
      setErro('Erro ao validar pagamento. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setProcessoId('');
    setTermoReferencia('');
    setUnidade('');
    setValorTotal('');
    setChecklist({
      nota_fiscal: false,
      orcamento: false,
      termo_recebimento: false,
      mapa_cotacoes: false,
      cnds_validadas: false,
    });
    setResultado(null);
    setErro(null);
  };

  const handleCopyMensagem = async () => {
    if (resultado?.mensagem_correcao) {
      try {
        await navigator.clipboard.writeText(resultado.mensagem_correcao);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Erro ao copiar:', err);
      }
    }
  };

  // Converter documentos do resultado para o formato do DocumentChecklist
  const getDocumentItems = (): DocumentItem[] => {
    if (!resultado) return [];

    return resultado.documentos.map((doc, index) => ({
      id: String(index),
      nome: doc.tipo,
      presente: doc.presente,
      valido: doc.valido,
      observacao: doc.observacoes.length > 0 ? doc.observacoes.join('. ') : undefined,
      obrigatorio: true,
    }));
  };

  // Calcular progresso do checklist
  const checklistCount = Object.values(checklist).filter(Boolean).length;
  const totalItems = checklistItems.length;

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        title="Liberação de Pagamento"
        description="Valide a documentação e libere pagamentos com segurança"
      />

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Formulário */}
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Dados do Processo"
              subtitle="Informe os dados do processo para validação"
              icon={<CreditCard size={20} />}
            />
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Dados do processo */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="ID do Processo"
                    placeholder="IGEVE-20260121-001"
                    value={processoId}
                    onChange={(e) => setProcessoId(e.target.value)}
                    disabled={loading}
                    hint="Opcional - será gerado automaticamente"
                  />
                  <Input
                    label="Termo de Referência"
                    placeholder="TR-001/2026"
                    value={termoReferencia}
                    onChange={(e) => setTermoReferencia(e.target.value)}
                    disabled={loading}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Unidade Requisitante"
                    placeholder="Setor de Compras"
                    value={unidade}
                    onChange={(e) => setUnidade(e.target.value)}
                    disabled={loading}
                  />
                  <Input
                    label="Valor Total"
                    placeholder="0,00"
                    value={valorTotal}
                    onChange={(e) => handleValorChange(e.target.value)}
                    leftIcon={<span className="text-slate-400 text-sm">R$</span>}
                    disabled={loading}
                  />
                </div>

                {/* Checklist de Documentos */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-medium text-slate-700">
                      Checklist de Documentos
                    </label>
                    <span className="text-sm text-slate-500">
                      {checklistCount}/{totalItems} marcados
                    </span>
                  </div>

                  {/* Barra de progresso */}
                  <div className="h-2 bg-slate-100 rounded-full mb-4 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        checklistCount === totalItems
                          ? 'bg-emerald-500'
                          : checklistCount > 0
                          ? 'bg-blue-500'
                          : 'bg-slate-300'
                      }`}
                      style={{ width: `${(checklistCount / totalItems) * 100}%` }}
                    />
                  </div>

                  <InteractiveChecklist
                    items={checklistItems}
                    checked={checklist}
                    onChange={handleChecklistChange}
                  />
                </div>

                {erro && (
                  <AlertBanner variant="danger" dismissible onDismiss={() => setErro(null)}>
                    {erro}
                  </AlertBanner>
                )}

                <div className="flex gap-3">
                  <Button
                    type="submit"
                    variant="accent"
                    loading={loading}
                    loadingText="Verificando..."
                    icon={<Search size={18} />}
                    fullWidth
                  >
                    Verificar Pagamento
                  </Button>

                  {(resultado || Object.values(checklist).some(Boolean)) && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleReset}
                      icon={<RotateCcw size={18} />}
                      disabled={loading}
                    >
                      Limpar
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Resultado */}
        <div>
          {loading && (
            <Card className="animate-pulse">
              <CardContent className="!mt-0">
                <div className="space-y-4">
                  <div className="h-8 bg-slate-200 rounded w-1/3" />
                  <div className="h-32 bg-slate-200 rounded" />
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                </div>
              </CardContent>
            </Card>
          )}

          {resultado && !loading && (
            <div className="space-y-6 animate-slide-up">
              {/* Status Principal */}
              <Card
                className={`border-2 ${
                  resultado.validacao.pode_pagar
                    ? 'border-emerald-200 bg-emerald-50'
                    : 'border-rose-200 bg-rose-50'
                }`}
              >
                <CardContent className="!mt-0">
                  <div className="flex items-center gap-4">
                    <div
                      className={`p-4 rounded-xl ${
                        resultado.validacao.pode_pagar
                          ? 'bg-emerald-100'
                          : 'bg-rose-100'
                      }`}
                    >
                      {resultado.validacao.pode_pagar ? (
                        <CheckCircle
                          size={40}
                          className="text-emerald-600"
                        />
                      ) : (
                        <XCircle size={40} className="text-rose-600" />
                      )}
                    </div>
                    <div>
                      <StatusGeralBadge
                        status={resultado.validacao.status_geral}
                        size="lg"
                      />
                      <p
                        className={`text-lg font-semibold mt-2 ${
                          resultado.validacao.pode_pagar
                            ? 'text-emerald-800'
                            : 'text-rose-800'
                        }`}
                      >
                        {resultado.validacao.pode_pagar
                          ? 'Pagamento Liberado'
                          : 'Pagamento Bloqueado'}
                      </p>
                    </div>
                  </div>

                  {/* Validações */}
                  <div className="grid grid-cols-3 gap-4 mt-6 pt-4 border-t border-slate-200">
                    <ValidationIndicator
                      label="Termo"
                      valid={resultado.validacao.termo_ok}
                    />
                    <ValidationIndicator
                      label="Valores"
                      valid={resultado.validacao.valores_ok}
                    />
                    <ValidationIndicator
                      label="Datas"
                      valid={resultado.validacao.datas_ok}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Processo ID */}
              <Card>
                <CardContent className="!mt-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500">Processo</p>
                      <p className="font-mono text-lg font-semibold text-slate-900">
                        {resultado.processo_id}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Motivo do Bloqueio */}
              {resultado.motivo_bloqueio && (
                <MotivoBloqueioBox motivo={resultado.motivo_bloqueio} />
              )}

              {/* Documentos */}
              <Card>
                <DocumentChecklist
                  documentos={getDocumentItems()}
                  title="Verificação de Documentos"
                />
              </Card>

              {/* Pendências */}
              <PendenciasList pendencias={resultado.pendencias} />

              {/* Mensagem de Correção */}
              {resultado.mensagem_correcao && (
                <Card>
                  <CardContent className="!mt-0">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-slate-900">
                        Mensagem de Correção
                      </h4>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCopyMensagem}
                        icon={copied ? <Check size={16} /> : <Copy size={16} />}
                      >
                        {copied ? 'Copiado!' : 'Copiar'}
                      </Button>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                      <p className="text-sm text-slate-700 whitespace-pre-wrap">
                        {resultado.mensagem_correcao}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Tramitação */}
              <TramitacaoCard tramitacao={resultado.tramitacao} />

              {/* Recomendação */}
              <RecomendacaoBox recomendacao={resultado.recomendacao} copiavel />
            </div>
          )}

          {!resultado && !loading && (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <div className="p-4 bg-slate-100 rounded-full mb-4">
                <CreditCard size={32} className="text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-700 mb-2">
                Nenhuma verificação realizada
              </h3>
              <p className="text-slate-500 max-w-sm">
                Preencha os dados do processo e marque os documentos no checklist
                para verificar a liberação do pagamento.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Componente auxiliar para indicadores de validação
function ValidationIndicator({ label, valid }: { label: string; valid: boolean }) {
  return (
    <div className="text-center">
      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">
        {label}
      </p>
      <div className="flex items-center justify-center gap-1">
        {valid ? (
          <>
            <CheckCircle size={16} className="text-emerald-600" />
            <span className="text-sm font-semibold text-emerald-600">OK</span>
          </>
        ) : (
          <>
            <XCircle size={16} className="text-rose-600" />
            <span className="text-sm font-semibold text-rose-600">Pendente</span>
          </>
        )}
      </div>
    </div>
  );
}
