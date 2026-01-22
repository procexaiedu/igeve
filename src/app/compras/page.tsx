'use client';

import { useState } from 'react';
import { Send, RotateCcw, FileText, AlertTriangle } from 'lucide-react';
import { PageHeader } from '@/components/layout/Header';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Input';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { Timeline, type TimelineItem } from '@/components/ui/Timeline';
import {
  ValorTermometro,
} from '@/components/dashboard/ValorTermometro';
import { ModalidadeCard } from '@/components/dashboard/ModalidadeBadge';
import { RequirementList } from '@/components/dashboard/DocumentChecklist';
import { TramitacaoCard } from '@/components/dashboard/TramitacaoCard';
import { RecomendacaoBox } from '@/components/dashboard/RecomendacaoBox';
import { analisarCompra } from '../actions/analisarCompra';
import type { SolicitacaoResponse } from '@/lib/types';

export default function ComprasPage() {
  const [mensagem, setMensagem] = useState('');
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState<SolicitacaoResponse | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!mensagem.trim()) {
      setErro('Por favor, descreva a solicitação de compra.');
      return;
    }

    setLoading(true);
    setErro(null);
    setResultado(null);

    try {
      const response = await analisarCompra({ mensagem });
      setResultado(response);
    } catch {
      setErro('Erro ao processar a solicitação. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMensagem('');
    setResultado(null);
    setErro(null);
  };

  // Converter tramitação para timeline
  const getTimelineItems = (): TimelineItem[] => {
    if (!resultado) return [];

    return [
      {
        id: '1',
        title: 'Solicitação Recebida',
        description: `ID: ${resultado.solicitacao_id || '---'}`,
        status: 'completed',
      },
      {
        id: '2',
        title: 'Classificação Realizada',
        description: `Modalidade: ${(resultado.classificacao?.modalidade || 'INDEFINIDO').replace('_', ' ')}`,
        status: 'completed',
      },
      {
        id: '3',
        title: (resultado.tramitacao?.status || 'PENDENTE').replace(/_/g, ' ').toLowerCase()
          .replace(/\b\w/g, c => c.toUpperCase()),
        description: resultado.tramitacao?.proximo_passo || 'Aguardando próximo passo',
        status: 'current',
        responsavel: resultado.tramitacao?.responsavel || 'Setor Responsável',
      },
      {
        id: '4',
        title: 'Aprovação Final',
        description: resultado.tramitacao?.aprovador || 'Aguardando definição',
        status: 'pending',
      },
    ];
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        title="Classificador de Compras"
        description="Analise solicitações de compra e descubra automaticamente a modalidade correta"
      />

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Formulário */}
        <div>
          <Card>
            <CardHeader
              title="Nova Solicitação"
              subtitle="Descreva a compra que deseja realizar"
              icon={<FileText size={20} />}
            />
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <Textarea
                  label="Descrição da Solicitação"
                  placeholder="Descreva o que precisa comprar, incluindo especificações, quantidade e valor estimado. Exemplo: Preciso comprar 10 notebooks para o laboratório de informática, valor estimado de R$ 50.000,00"
                  rows={6}
                  value={mensagem}
                  onChange={(e) => setMensagem(e.target.value)}
                  disabled={loading}
                  required
                  hint="Inclua o valor estimado para uma classificação mais precisa"
                />

                {erro && (
                  <AlertBanner variant="danger" dismissible>
                    {erro}
                  </AlertBanner>
                )}

                <div className="flex gap-3">
                  <Button
                    type="submit"
                    variant="accent"
                    loading={loading}
                    loadingText="Analisando..."
                    icon={<Send size={18} />}
                    fullWidth
                  >
                    Analisar Solicitação
                  </Button>
                  
                  {(resultado || mensagem) && (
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

          {/* Dicas */}
          <Card className="mt-6">
            <CardContent className="!mt-0">
              <h4 className="font-semibold text-slate-900 mb-3">Dicas para uma boa descrição</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <span className="text-blue-500">•</span>
                  Inclua o valor estimado da compra (ex: R$ 5.000)
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500">•</span>
                  Especifique a quantidade de itens
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500">•</span>
                  Descreva a finalidade/uso do material
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500">•</span>
                  Mencione urgência, se houver
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Resultado */}
        <div>
          {loading && (
            <Card className="animate-pulse">
              <CardContent className="!mt-0">
                <div className="space-y-4">
                  <div className="h-8 bg-slate-200 rounded w-1/2" />
                  <div className="h-24 bg-slate-200 rounded" />
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                  <div className="h-4 bg-slate-200 rounded w-1/2" />
                </div>
              </CardContent>
            </Card>
          )}

          {resultado && !loading && (
            <div className="space-y-6 animate-slide-up">
              {/* Alertas */}
              {resultado.alertas.alerta && (
                <AlertBanner 
                  variant="warning" 
                  title="Atenção"
                >
                  {resultado.alertas.alerta}
                  {resultado.alertas.alerta_especial && (
                    <p className="mt-2 font-medium">
                      {resultado.alertas.alerta_especial}
                    </p>
                  )}
                </AlertBanner>
              )}

              {/* Badge da Modalidade */}
              <ModalidadeCard
                modalidade={resultado.classificacao.modalidade}
                valorEmSM={resultado.classificacao.valor_em_sm}
              />

              {/* Termômetro de Valor */}
              <Card>
                <CardHeader title="Valor em Salários Mínimos" />
                <CardContent>
                  <ValorTermometro
                    valorEmSM={resultado.classificacao.valor_em_sm}
                    modalidade={resultado.classificacao.modalidade}
                  />
                </CardContent>
              </Card>

              {/* Requisitos e Documentos */}
              <Card>
                <CardHeader title="Requisitos do Processo" />
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-2 mb-4">
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <p className="text-sm text-slate-500">Mínimo de Cotações</p>
                      <p className="text-2xl font-bold text-slate-900">
                        {resultado.requisitos.minimo_cotacoes}
                      </p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <p className="text-sm text-slate-500">Tipo de Cotação</p>
                      <p className="text-2xl font-bold text-slate-900 capitalize">
                        {resultado.requisitos.tipo_cotacao}
                      </p>
                    </div>
                  </div>

                  <RequirementList
                    items={resultado.requisitos.documentos}
                    title="Documentos Necessários"
                  />

                  {resultado.requisitos.cnds_necessarias && (
                    <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-2">
                      <AlertTriangle size={18} className="text-amber-600" />
                      <span className="text-sm text-amber-800 font-medium">
                        CNDs do fornecedor são obrigatórias
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Tramitação */}
              <TramitacaoCard tramitacao={resultado.tramitacao} />

              {/* Timeline */}
              <Card>
                <CardHeader title="Fluxo do Processo" />
                <CardContent>
                  <Timeline items={getTimelineItems()} />
                </CardContent>
              </Card>

              {/* Recomendação */}
              <RecomendacaoBox
                recomendacao={resultado.recomendacao}
                copiavel
              />
            </div>
          )}

          {!resultado && !loading && (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <div className="p-4 bg-slate-100 rounded-full mb-4">
                <FileText size={32} className="text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-700 mb-2">
                Nenhuma análise realizada
              </h3>
              <p className="text-slate-500 max-w-sm">
                Descreva sua solicitação de compra ao lado e clique em &quot;Analisar&quot; para ver a classificação e os requisitos.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
