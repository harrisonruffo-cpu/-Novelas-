import React, { useState } from 'react';
import { 
  Sparkles, 
  X, 
  BarChart3, 
  Briefcase, 
  FileSpreadsheet, 
  Cpu, 
  GraduationCap, 
  Plus, 
  Search, 
  Loader2,
  Check
} from 'lucide-react';
import { DOCUMENT_TEMPLATES } from '../data/templates';
import { TemplateItem } from '../types';

interface TemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (title: string, content: string) => void;
}

export const TemplatesModal: React.FC<TemplatesModalProps> = ({
  isOpen,
  onClose,
  onSelectTemplate
}) => {
  const [activeTab, setActiveTab] = useState<'gallery' | 'ai'>('gallery');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // AI Generator state
  const [aiTopic, setAiTopic] = useState('');
  const [aiDocType, setAiDocType] = useState('Proposta Comercial');
  const [aiTone, setAiTone] = useState('Profissional e Persuasivo');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const categories = [
    { id: 'all', label: 'Todos os Modelos' },
    { id: 'business', label: 'Negócios & Gestão' },
    { id: 'tech', label: 'Tecnologia' },
    { id: 'creative', label: 'Criativo & Design' },
    { id: 'academic', label: 'Acadêmico' },
  ];

  const filteredTemplates = DOCUMENT_TEMPLATES.filter(template => {
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    const matchesSearch = template.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          template.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'BarChart3': return <BarChart3 className="w-5 h-5 text-indigo-600" />;
      case 'Briefcase': return <Briefcase className="w-5 h-5 text-blue-600" />;
      case 'FileSpreadsheet': return <FileSpreadsheet className="w-5 h-5 text-emerald-600" />;
      case 'Cpu': return <Cpu className="w-5 h-5 text-amber-600" />;
      case 'GraduationCap': return <GraduationCap className="w-5 h-5 text-purple-600" />;
      case 'Sparkles': return <Sparkles className="w-5 h-5 text-pink-600" />;
      default: return <BarChart3 className="w-5 h-5 text-slate-600" />;
    }
  };

  const handleGenerateWithAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTopic.trim()) return;

    setIsGenerating(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/ai/generate-template', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: aiTopic,
          docType: aiDocType,
          tone: aiTone
        })
      });

      const data = await res.json();
      if (!res.ok && !data.content) {
        throw new Error(data.error || 'Erro ao gerar modelo');
      }

      onSelectTemplate(data.title || `${aiDocType}: ${aiTopic}`, data.content);
      onClose();
    } catch (err: any) {
      console.error('Error generating template:', err);
      setErrorMsg(err.message || 'Falha ao conectar com o serviço de IA.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div 
      id="templates-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200"
    >
      <div 
        id="templates-modal-container"
        className="w-full max-w-4xl max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-white">
          <div>
            <h2 id="templates-modal-title" className="text-xl font-bold text-slate-900 tracking-tight">
              Galeria de Modelos & Criação Inteligente
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Inicie com modelos testados para o Google Docs ou gere um documento completo com IA.
            </p>
          </div>
          <button
            id="templates-modal-close-btn"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex border-b border-slate-200 px-6 bg-slate-50/80">
          <button
            id="tab-btn-gallery"
            onClick={() => setActiveTab('gallery')}
            className={`py-3.5 px-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'gallery'
                ? 'border-indigo-600 text-indigo-600 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Modelos Prontos</span>
            <span className="px-2 py-0.5 text-xs rounded-full bg-slate-200 text-slate-700 font-semibold">
              {DOCUMENT_TEMPLATES.length}
            </span>
          </button>
          <button
            id="tab-btn-ai-generator"
            onClick={() => setActiveTab('ai')}
            className={`py-3.5 px-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'ai'
                ? 'border-indigo-600 text-indigo-600 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-4 h-4 text-indigo-500" />
            <span>Gerar Modelo Personalizado com IA</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'gallery' ? (
            <div className="space-y-5">
              {/* Filter controls */}
              <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
                <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                  {categories.map(cat => (
                    <button
                      key={cat.id}
                      id={`category-filter-${cat.id}`}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                        selectedCategory === cat.id
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="search-templates-input"
                    type="text"
                    placeholder="Buscar modelo..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>

              {/* Template cards grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {filteredTemplates.map(template => (
                  <div
                    key={template.id}
                    id={`template-card-${template.id}`}
                    onClick={() => {
                      onSelectTemplate(template.title, template.initialContent);
                      onClose();
                    }}
                    className="group border border-slate-200 hover:border-indigo-500 hover:shadow-md rounded-xl p-4 transition-all duration-200 cursor-pointer bg-white flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 rounded-lg bg-slate-50 group-hover:bg-indigo-50 transition-colors">
                            {getIcon(template.icon)}
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                              {template.title}
                            </h4>
                            <span className="text-[11px] font-medium text-slate-400 capitalize">
                              {template.category}
                            </span>
                          </div>
                        </div>
                        {template.badge && (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-indigo-50 text-indigo-700">
                            {template.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 mt-2">
                        {template.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-indigo-600 font-medium">
                      <span>Usar este modelo</span>
                      <Plus className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                ))}
              </div>

              {filteredTemplates.length === 0 && (
                <div className="py-12 text-center text-slate-400">
                  <p className="text-sm">Nenhum modelo encontrado para sua busca.</p>
                </div>
              )}
            </div>
          ) : (
            /* AI Generator tab */
            <form onSubmit={handleGenerateWithAi} className="max-w-2xl mx-auto space-y-5 py-2">
              <div className="bg-indigo-50/60 border border-indigo-100 rounded-xl p-4 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-indigo-600 mt-0.5 shrink-0" />
                <div className="text-xs text-indigo-900 leading-relaxed">
                  <strong>Gerador Inteligente com Gemini:</strong> Descreva qualquer assunto, projeto ou objetivo. O assistente criará um documento completo estruturado com títulos, sumários e seções detalhadas.
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tipo de Documento
                </label>
                <select
                  id="ai-doc-type-select"
                  value={aiDocType}
                  onChange={(e) => setAiDocType(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                >
                  <option value="Proposta Comercial de Serviços">Proposta Comercial de Serviços</option>
                  <option value="Relatório Técnico de Projeto">Relatório Técnico de Projeto</option>
                  <option value="Plano de Negócios & Estratégia">Plano de Negócios & Estratégia</option>
                  <option value="Contrato de Prestação de Serviços">Contrato de Prestação de Serviços</option>
                  <option value="Ata de Reunião com Decisões">Ata de Reunião com Decisões</option>
                  <option value="Manual / Documentação de Software">Manual / Documentação de Software</option>
                  <option value="Artigo de Pesquisa e Opinião">Artigo de Pesquisa e Opinião</option>
                  <option value="Briefing Criativo e Estratégia">Briefing Criativo e Estratégia</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tema, Objetivo e Detalhes Específicos
                </label>
                <textarea
                  id="ai-topic-textarea"
                  rows={4}
                  placeholder="Ex: Consultoria para automação de processos contábeis da Empresa XYZ, com prazo de 60 dias, incluindo diagnóstico, testes e suporte..."
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  required
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tom de Voz Desejado
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    'Profissional & Executivo',
                    'Persuasivo & Comercial',
                    'Técnico & Preciso',
                    'Claro & Acessível'
                  ].map((tone) => (
                    <button
                      type="button"
                      key={tone}
                      id={`tone-select-${tone.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                      onClick={() => setAiTone(tone)}
                      className={`px-3 py-2 rounded-lg text-xs text-left border transition-all ${
                        aiTone === tone
                          ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 font-semibold shadow-2xs'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {tone}
                    </button>
                  ))}
                </div>
              </div>

              {errorMsg && (
                <p className="text-xs text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">
                  {errorMsg}
                </p>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  id="submit-generate-template-btn"
                  disabled={isGenerating || !aiTopic.trim()}
                  className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors disabled:opacity-50"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Gerando Documento Completo...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Criar Documento com IA</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end px-6 py-4 bg-slate-50 border-t border-slate-100">
          <button
            id="close-templates-modal-bottom-btn"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
