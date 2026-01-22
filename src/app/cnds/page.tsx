'use client';

import { useState } from 'react';
import { FileCheck, Plus, Trash2, Search, RotateCcw } from 'lucide-react';
import { PageHeader } from '@/components/layout/Header';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Button, IconButton } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { StatusGeralBadge } from '@/components/ui/StatusBadge';
import { CNDTable } from '@/components/dashboard/CNDTable';
import { TramitacaoCard } from '@/components/dashboard/TramitacaoCard';
import {
  RecomendacaoBox,
  MensagemFornecedorBox,
  MotivoBloqueioBox,
  PendenciasList,
} from '@/components/dashboard/RecomendacaoBox';
import { validarCND } from '../actions/validarCND';
import type { CNDResponse, CertidaoInput, StatusCND } from '@/lib/types';
import { formatCNPJ, parseCNPJ } from '@/lib/utils';

const tiposCertidao = [
  { value: 'CND Federal', label: 'CND Federal (Receita/PGFN)' },
  { value: 'CND Estadual', label: 'CND Estadual (SEFAZ)' },
  { value: 'CND Municipal', label: 'CND Municipal (Prefeitura)' },
  { value: 'CRF FGTS', label: 'CRF - FGTS' },
  { value: 'CNDT', label: 'CNDT - Débitos Trabalhistas' },
  { value: 'Contrato Social', label: 'Contrato Social' },
];

const statusOptions: Array<{ value: StatusCND; label: string }> = [
  { value: 'VALIDA', label: 'Válida' },
  { value: 'VENCIDA', label: 'Vencida' },
  { value: 'NAO_APRESENTADA', label: 'Não Apresentada' },
  { value: 'CNPJ_DIVERGENTE', label: 'CNPJ Divergente' },
];

interface CertidaoFormItem extends CertidaoInput {
  id: string;
}

export default function CNDsPage() {
  // Form state
  const [cnpj, setCnpj] = useState('');
  const [razaoSocial, setRazaoSocial] = useState('');
  const [valorNF, setValorNF] = useState('');
  const [dataNF, setDataNF] = useState('');
  const [certidoes, setCertidoes] = useState<CertidaoFormItem[]>([
    createEmptyCertidao('CND Federal'),
    createEmptyCertidao('CND Estadual'),
    createEmptyCertidao('CND Municipal'),
  ]);

  // UI state
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState<CNDResponse | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  function createEmptyCertidao(tipo: string): CertidaoFormItem {
    return {
      id: Math.random().toString(36).substring(7),
      tipo,
      data_emissao: '',
      data_validade: '',
      status: 'VALIDA',
    };
  }

  const handleCNPJChange = (value: string) => {
    const cleaned = value.replace(/\D/g, '').substring(0, 14);
    setCnpj(formatCNPJ(cleaned));
  };

  const handleValorChange = (value: string) => {
    // Remove tudo que não for número ou vírgula/ponto
    const cleaned = value.replace(/[^\d,]/g, '');
    setValorNF(cleaned);
  };

  const addCertidao = () => {
    setCertidoes([...certidoes, createEmptyCertidao('')]);
  };

  const removeCertidao = (id: string) => {
    if (certidoes.length > 1) {
      setCertidoes(certidoes.filter((c) => c.id !== id));
    }
  };

  const updateCertidao = (id: string, field: keyof CertidaoInput, value: string) => {
    setCertidoes(
      certidoes.map((c) =>
        c.id === id ? { ...c, [field]: value } : c
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validações básicas
    if (!cnpj || parseCNPJ(cnpj).length !== 14) {
      setErro('CNPJ inválido. Digite os 14 dígitos.');
      return;
    }

    if (!razaoSocial.trim()) {
      setErro('Informe a razão social do fornecedor.');
      return;
    }

    setLoading(true);
    setErro(null);
    setResultado(null);

    try {
      const valorNumerico = parseFloat(valorNF.replace(',', '.')) || 0;
      
      const response = await validarCND({
        cnpj_fornecedor: parseCNPJ(cnpj),
        razao_social: razaoSocial,
        valor_nota_fiscal: valorNumerico,
        data_nota_fiscal: dataNF,
        certidoes: certidoes.map((c) => ({
          tipo: c.tipo,
          data_emissao: c.data_emissao,
          data_validade: c.data_validade,
          status: c.status,
        })),
      });

      setResultado(response);
    } catch {
      setErro('Erro ao validar CNDs. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setCnpj('');
    setRazaoSocial('');
    setValorNF('');
    setDataNF('');
    setCertidoes([
      createEmptyCertidao('CND Federal'),
      createEmptyCertidao('CND Estadual'),
      createEmptyCertidao('CND Municipal'),
    ]);
    setResultado(null);
    setErro(null);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        title="Validador de CNDs"
        description="Verifique a regularidade fiscal dos fornecedores antes do pagamento"
      />

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Formulário */}
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Dados do Fornecedor"
              subtitle="Informe os dados básicos para validação"
              icon={<FileCheck size={20} />}
            />
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Dados básicos */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="CNPJ"
                    placeholder="00.000.000/0000-00"
                    value={cnpj}
                    onChange={(e) => handleCNPJChange(e.target.value)}
                    disabled={loading}
                    required
                  />
                  <Input
                    label="Razão Social"
                    placeholder="Nome da empresa"
                    value={razaoSocial}
                    onChange={(e) => setRazaoSocial(e.target.value)}
                    disabled={loading}
                    required
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Valor da NF"
                    placeholder="0,00"
                    value={valorNF}
                    onChange={(e) => handleValorChange(e.target.value)}
                    leftIcon={<span className="text-slate-400 text-sm">R$</span>}
                    disabled={loading}
                  />
                  <Input
                    label="Data da NF"
                    type="date"
                    value={dataNF}
                    onChange={(e) => setDataNF(e.target.value)}
                    disabled={loading}
                  />
                </div>

                {/* Lista de Certidões */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-medium text-slate-700">
                      Certidões
                    </label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={addCertidao}
                      icon={<Plus size={16} />}
                      disabled={loading}
                    >
                      Adicionar
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {certidoes.map((certidao, index) => (
                      <div
                        key={certidao.id}
                        className="p-4 bg-slate-50 rounded-lg border border-slate-200"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm font-medium text-slate-600">
                            Certidão {index + 1}
                          </span>
                          {certidoes.length > 1 && (
                            <IconButton
                              variant="ghost"
                              size="sm"
                              icon={<Trash2 size={16} />}
                              onClick={() => removeCertidao(certidao.id)}
                              aria-label="Remover certidão"
                              disabled={loading}
                            />
                          )}
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <Select
                            label="Tipo"
                            options={tiposCertidao}
                            value={certidao.tipo}
                            onChange={(value) =>
                              updateCertidao(certidao.id, 'tipo', value)
                            }
                            disabled={loading}
                          />
                          <Select
                            label="Status"
                            options={statusOptions}
                            value={certidao.status}
                            onChange={(value) =>
                              updateCertidao(certidao.id, 'status', value as StatusCND)
                            }
                            disabled={loading}
                          />
                          <Input
                            label="Emissão"
                            type="date"
                            value={certidao.data_emissao}
                            onChange={(e) =>
                              updateCertidao(certidao.id, 'data_emissao', e.target.value)
                            }
                            disabled={loading}
                          />
                          <Input
                            label="Validade"
                            type="date"
                            value={certidao.data_validade}
                            onChange={(e) =>
                              updateCertidao(certidao.id, 'data_validade', e.target.value)
                            }
                            disabled={loading}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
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
                    loadingText="Validando..."
                    icon={<Search size={18} />}
                    fullWidth
                  >
                    Validar Regularidade
                  </Button>
                  
                  {(resultado || cnpj) && (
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
              {/* Status Geral */}
              <Card>
                <CardContent className="!mt-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500 mb-1">Status da Validação</p>
                      <StatusGeralBadge
                        status={resultado.validacao.status_geral}
                        size="lg"
                      />
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-slate-500 mb-1">Processo</p>
                      <p className="font-mono text-sm font-medium text-slate-700">
                        {resultado.processo_id}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mt-6 pt-4 border-t border-slate-100">
                    <div className="text-center">
                      <p className="text-xs text-slate-500 uppercase tracking-wider">CNPJ</p>
                      <p className={`text-sm font-semibold ${
                        resultado.validacao.cnpj_validado
                          ? 'text-emerald-600'
                          : 'text-rose-600'
                      }`}>
                        {resultado.validacao.cnpj_validado ? 'Validado' : 'Inválido'}
                      </p>
                    </div>
                    <div className="text-center border-x border-slate-100">
                      <p className="text-xs text-slate-500 uppercase tracking-wider">Pagamento</p>
                      <p className={`text-sm font-semibold ${
                        resultado.validacao.pode_pagar
                          ? 'text-emerald-600'
                          : 'text-rose-600'
                      }`}>
                        {resultado.validacao.pode_pagar ? 'Liberado' : 'Bloqueado'}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-slate-500 uppercase tracking-wider">Fornecedor</p>
                      <p className="text-sm font-medium text-slate-700 truncate" title={resultado.fornecedor.razao_social}>
                        {resultado.fornecedor.razao_social}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Alertas */}
              {resultado.alertas.length > 0 && (
                <div className="space-y-2">
                  {resultado.alertas.map((alerta, index) => (
                    <AlertBanner key={index} variant="warning">
                      {alerta}
                    </AlertBanner>
                  ))}
                </div>
              )}

              {/* Motivo do Bloqueio */}
              {resultado.motivo_bloqueio && (
                <MotivoBloqueioBox motivo={resultado.motivo_bloqueio} />
              )}

              {/* Tabela de CNDs */}
              <Card>
                <CNDTable certidoes={resultado.certidoes} />
              </Card>

              {/* Pendências */}
              <PendenciasList
                pendencias={{
                  faltantes: resultado.pendencias.faltantes,
                  vencidas: resultado.pendencias.vencidas,
                }}
              />

              {/* Tramitação */}
              <TramitacaoCard tramitacao={resultado.tramitacao} />

              {/* Recomendação */}
              <RecomendacaoBox recomendacao={resultado.recomendacao} copiavel />

              {/* Mensagem para Fornecedor */}
              {resultado.mensagem_padrao_email && (
                <MensagemFornecedorBox mensagem={resultado.mensagem_padrao_email} />
              )}
            </div>
          )}

          {!resultado && !loading && (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <div className="p-4 bg-slate-100 rounded-full mb-4">
                <FileCheck size={32} className="text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-700 mb-2">
                Nenhuma validação realizada
              </h3>
              <p className="text-slate-500 max-w-sm">
                Preencha os dados do fornecedor e as certidões ao lado para verificar a regularidade fiscal.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
