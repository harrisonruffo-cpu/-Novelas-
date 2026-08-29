import React, { useState } from 'react';
import { 
  Sparkles, 
  CheckCheck, 
  BookOpen, 
  Languages, 
  Smile, 
  ListChecks, 
  Wand2, 
  Send, 
  Copy, 
  Check, 
  ArrowRight, 
  RefreshCw, 
  Loader2, 
  X,
  ChevronDown
} from 'lucide-react';
import { DocumentContent } from '../types';

interface AiAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  document: DocumentContent;
  selectedText?: string;
  onApplyText: (newText: string, mode: 'replace' | 'append' | 'prepend') => void;
}

export const AiAssistant: React.FC<AiAssistantProps> = ({
  isOpen,
  onClose,
  document,
  selectedText = '',
  onApplyText
}) => {
  const [activeTab, setActiveTab] = useState<'tools' | 'chat'>('tools');
  const [selectedAction, setSelectedAction] = useState<string>('rewrite');
  const [customPrompt, setCustomPrompt] = useState('');
  const [toneOption, setToneOption] = useState('Executivo & Profissional');
  const [targetLanguage, setTargetLanguage] = useState('Inglês');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedOutput, setGeneratedOutput] = useState<string | null>(null);
  const [hasCopied, setHasCopied] = useState(false);
  const [chatHistory, setChatHistory] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    {
      sender: 'ai',
      text: 'Olá! Sou o seu assistente de redação e análise documental com Gemini. Como posso ajudar com este documento hoje?'
    }
  ]);

  if (!isOpen) return null;

  const targetContent = selectedText.trim() || document.bodyText;

  const quickActions = [
    {
      id: 'grammar',
      label: 'Corrigir Ortografia & Gramática',
      icon: CheckCheck,
      desc: 'Corrige pontuação, concordância e erros lexicais.',
      badge: 'Essencial'
    },
    {
      id: 'rewrite',
      label: 'Melhorar Redação & Clareza',
      icon: Wand2,
      desc: 'Torna o texto mais fluido, elegante e conciso.',
      badge: 'Recomendado'
    },
    {
      id: 'summarize',
      label: 'Resumo Executivo (Bullets)',
      icon: BookOpen,
      desc: 'Sintetiza os pontos-chave em tópicos acionáveis.'
    },
    {
      id: 'expand',
      label: 'Expandir & Detalhar',
      icon: Sparkles,
      desc: 'Adiciona justificativas, exemplos e fundamentação.'
    },
    {
      id: 'action-items',
      label: 'Extrair Tarefas / Checklist',
      icon: ListChecks,
      desc: 'Gera uma lista de ações e prazos a partir do texto.'
    },
    {
      id: 'tone',
      label: 'Ajustar Tom de Voz',
      icon: Smile,
      desc: 'Altera o tom para formal, comercial, persuasivo ou simples.'
    },
    {
      id: 'translate',
      label: 'Traduzir Idioma',
      icon: Languages,
      desc: 'Tradução precisa preservando estilo e termos técnicos.'
    }
  ];

  const handleRunAiAction = async (actionId: string) => {
    setIsLoading(true);
    setGeneratedOutput(null);

    try {
      const res = await fetch('/api/ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: actionId,
          text: targetContent,
          tone: toneOption,
          language: targetLanguage,
          context: `Título do Documento: ${document.title}\n\nConteúdo:\n${document.bodyText.slice(0, 1500)}`
        })
      });

      const data = await res.json();
      setGeneratedOutput(data.result || 'Nenhuma sugestão foi gerada.');
    } catch (err: any) {
      console.error('Error running AI action:', err);
      setGeneratedOutput('Erro ao conectar com o serviço de IA. Verifique sua conexão.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPrompt.trim()) return;

    const userMessage = customPrompt.trim();
    setChatHistory(prev => [...prev, { sender: 'user', text: userMessage }]);
    setCustomPrompt('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'chat',
          prompt: userMessage,
          text: targetContent,
          context: `Documento: ${document.title}\n\n${document.bodyText.slice(0, 3000)}`
        })
      });

      const data = await res.json();
      setChatHistory(prev => [
        ...prev, 
        { sender: 'ai', text: data.result || 'Sem resposta do assistente.' }
      ]);
    } catch (err) {
      setChatHistory(prev => [
        ...prev, 
        { sender: 'ai', text: 'Desculpe, ocorreu um erro ao consultar o modelo de IA.' }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (!generatedOutput) return;
    navigator.clipboard.writeText(generatedOutput);
    setHasCopied(true);
    setTimeout(() => setHasCopied(false), 2000);
  };

  return (
    <aside 
      id="ai-assistant-sidebar"
      className="w-80 sm:w-96 bg-white border-l border-slate-200 flex flex-col h-full z-20 shadow-lg animate-in slide-in-from-right duration-200"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/70">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-600 text-white">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 id="ai-assistant-title" className="text-sm font-bold text-slate-900 leading-tight">
              Copilot Gemini AI
            </h3>
            <span className="text-[10px] text-slate-500">
              {selectedText ? '🎯 Aplicando ao texto selecionado' : '📄 Analisando documento inteiro'}
            </span>
          </div>
        </div>
        <button
          id="close-ai-assistant-btn"
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-200/50 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 px-4 bg-white">
        <button
          id="ai-tab-tools"
          onClick={() => setActiveTab('tools')}
          className={`flex-1 py-2.5 text-xs font-semibold border-b-2 text-center transition-colors ${
            activeTab === 'tools'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Ferramentas Rápidas
        </button>
        <button
          id="ai-tab-chat"
          onClick={() => setActiveTab('chat')}
          className={`flex-1 py-2.5 text-xs font-semibold border-b-2 text-center transition-colors ${
            activeTab === 'chat'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Conversar com o Doc
        </button>
      </div>

      {/* Body Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeTab === 'tools' ? (
          <>
            {/* Quick Action Selection */}
            <div className="space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Ações de Redação & Análise
              </span>
              <div className="space-y-1.5">
                {quickActions.map(action => {
                  const Icon = action.icon;
                  const isSelected = selectedAction === action.id;
                  return (
                    <div
                      key={action.id}
                      id={`quick-action-${action.id}`}
                      onClick={() => {
                        setSelectedAction(action.id);
                        if (action.id !== 'tone' && action.id !== 'translate') {
                          handleRunAiAction(action.id);
                        }
                      }}
                      className={`p-2.5 rounded-lg border transition-all cursor-pointer flex items-start justify-between gap-2 ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/40 text-slate-900 shadow-2xs'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${isSelected ? 'text-indigo-600' : 'text-slate-500'}`} />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-semibold leading-tight">{action.label}</span>
                            {action.badge && (
                              <span className="text-[9px] px-1.5 py-0.2 rounded-sm bg-indigo-100 text-indigo-800 font-bold">
                                {action.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{action.desc}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Configs for Tone / Translate */}
            {selectedAction === 'tone' && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <label className="text-xs font-semibold text-slate-700">Selecione o Tom:</label>
                <select
                  id="tone-picker-select"
                  value={toneOption}
                  onChange={(e) => setToneOption(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-300 rounded-md text-xs font-medium text-slate-800"
                >
                  <option value="Executivo & Profissional">Executivo & Profissional</option>
                  <option value="Persuasivo & Comercial">Persuasivo & Comercial</option>
                  <option value="Direto & Conciso">Direto & Conciso</option>
                  <option value="Acadêmico & Técnico">Acadêmico & Técnico</option>
                  <option value="Amigável & Empático">Amigável & Empático</option>
                </select>
                <button
                  id="execute-tone-btn"
                  onClick={() => handleRunAiAction('tone')}
                  disabled={isLoading}
                  className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-xs font-semibold transition-colors disabled:opacity-50"
                >
                  Aplicar Tom
                </button>
              </div>
            )}

            {selectedAction === 'translate' && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <label className="text-xs font-semibold text-slate-700">Idioma de Destino:</label>
                <select
                  id="language-picker-select"
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-300 rounded-md text-xs font-medium text-slate-800"
                >
                  <option value="Inglês">Inglês (English)</option>
                  <option value="Espanhol">Espanhol (Español)</option>
                  <option value="Francês">Francês (Français)</option>
                  <option value="Alemão">Alemão (Deutsch)</option>
                  <option value="Italiano">Italiano (Italiano)</option>
                  <option value="Japonês">Japonês (日本語)</option>
                </select>
                <button
                  id="execute-translate-btn"
                  onClick={() => handleRunAiAction('translate')}
                  disabled={isLoading}
                  className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-xs font-semibold transition-colors disabled:opacity-50"
                >
                  Traduzir Agora
                </button>
              </div>
            )}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex flex-col items-center justify-center p-6 border border-indigo-100 bg-indigo-50/50 rounded-xl">
                <Loader2 className="w-6 h-6 text-indigo-600 animate-spin" />
                <span className="text-xs font-semibold text-indigo-900 mt-2">
                  Processando com Gemini...
                </span>
                <span className="text-[11px] text-indigo-600/80 mt-0.5">
                  Refinando estrutura e vocabulário
                </span>
              </div>
            )}

            {/* Generated Result Output */}
            {generatedOutput && !isLoading && (
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50">
                <div className="flex items-center justify-between px-3 py-2 bg-slate-100/70 border-b border-slate-200">
                  <span className="text-[11px] font-bold text-slate-700">Resultado Gerado:</span>
                  <div className="flex items-center gap-1">
                    <button
                      id="copy-ai-output-btn"
                      onClick={handleCopy}
                      title="Copiar texto"
                      className="p-1 text-slate-500 hover:text-slate-800 rounded-sm hover:bg-slate-200 transition-colors"
                    >
                      {hasCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="p-3 text-xs text-slate-800 whitespace-pre-line leading-relaxed max-h-60 overflow-y-auto bg-white">
                  {generatedOutput}
                </div>

                <div className="p-2.5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row gap-1.5">
                  <button
                    id="apply-replace-selection-btn"
                    onClick={() => onApplyText(generatedOutput, selectedText ? 'replace' : 'replace')}
                    className="flex-1 px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-[11px] font-semibold transition-colors flex items-center justify-center gap-1"
                  >
                    <span>{selectedText ? 'Substituir Seleção' : 'Substituir Documento'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                  <button
                    id="apply-append-btn"
                    onClick={() => onApplyText(generatedOutput, 'append')}
                    className="px-2.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-md text-[11px] font-medium transition-colors"
                  >
                    Inserir no Fim
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          /* Chat Tab */
          <div className="flex flex-col h-full space-y-3">
            <div className="flex-1 space-y-3 overflow-y-auto pr-1">
              {chatHistory.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] p-3 rounded-xl text-xs leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-indigo-600 text-white rounded-br-xs'
                        : 'bg-slate-100 text-slate-800 rounded-bl-xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex items-center gap-2 text-xs text-slate-400 p-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                  <span>Gemini digitando...</span>
                </div>
              )}
            </div>

            {/* Input Box */}
            <form onSubmit={handleSendChat} className="pt-2 border-t border-slate-200">
              <div className="relative">
                <input
                  id="ai-chat-prompt-input"
                  type="text"
                  placeholder="Pergunte algo sobre o documento..."
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  className="w-full pl-3 pr-9 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
                <button
                  type="submit"
                  id="submit-ai-chat-btn"
                  disabled={!customPrompt.trim() || isLoading}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 text-indigo-600 hover:text-indigo-800 disabled:text-slate-300 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </aside>
  );
};
