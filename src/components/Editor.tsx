import React, { useRef, useEffect, useState } from 'react';
import { 
  Bold, 
  Italic, 
  Underline, 
  Strikethrough, 
  Heading1, 
  Heading2, 
  Heading3, 
  List, 
  ListOrdered, 
  Quote, 
  Code, 
  Minus, 
  Table, 
  Sparkles, 
  Undo, 
  Redo, 
  AlignLeft, 
  Clock, 
  FileText,
  Check
} from 'lucide-react';
import { DocumentContent } from '../types';

interface EditorProps {
  document: DocumentContent;
  onChangeContent: (newText: string) => void;
  onSelectTextForAi: (selectedText: string) => void;
  onOpenAi: () => void;
  onSave: () => void;
}

export const Editor: React.FC<EditorProps> = ({
  document,
  onChangeContent,
  onSelectTextForAi,
  onOpenAi,
  onSave
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [history, setHistory] = useState<string[]>([document.bodyText]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [selection, setSelection] = useState<string>('');
  const [metrics, setMetrics] = useState({
    words: 0,
    characters: 0,
    paragraphs: 0,
    readingTime: 1
  });

  // Calculate live stats
  useEffect(() => {
    const text = document.bodyText || '';
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0).length;
    const readingTime = Math.max(1, Math.ceil(words / 200));

    setMetrics({
      words,
      characters: chars,
      paragraphs,
      readingTime
    });
  }, [document.bodyText]);

  // Handle selection updates
  const handleSelect = () => {
    if (!textareaRef.current) return;
    const start = textareaRef.current.selectionStart;
    const end = textareaRef.current.selectionEnd;
    const selected = document.bodyText.substring(start, end);
    setSelection(selected);
    if (selected.trim().length > 0) {
      onSelectTextForAi(selected);
    }
  };

  // Content change wrapper with history
  const updateContentWithHistory = (newText: string) => {
    onChangeContent(newText);
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newText);
    if (newHistory.length > 50) newHistory.shift();
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const prev = history[historyIndex - 1];
      setHistoryIndex(historyIndex - 1);
      onChangeContent(prev);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const next = history[historyIndex + 1];
      setHistoryIndex(historyIndex + 1);
      onChangeContent(next);
    }
  };

  // Formatting helpers
  const applyFormatting = (prefix: string, suffix: string = '') => {
    if (!textareaRef.current) return;
    const el = textareaRef.current;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const text = document.bodyText;
    const selected = text.substring(start, end);

    const replacement = `${prefix}${selected || 'texto'}${suffix}`;
    const newText = text.substring(0, start) + replacement + text.substring(end);
    updateContentWithHistory(newText);

    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length + (selected.length || 5));
    }, 10);
  };

  const applyLinePrefix = (prefix: string) => {
    if (!textareaRef.current) return;
    const el = textareaRef.current;
    const start = el.selectionStart;
    const text = document.bodyText;
    const lineStart = text.lastIndexOf('\n', start - 1) + 1;

    const newText = text.substring(0, lineStart) + prefix + text.substring(lineStart);
    updateContentWithHistory(newText);

    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length);
    }, 10);
  };

  const insertTable = () => {
    const tableMarkdown = `\n| Item | Descrição | Status | Prazo |\n|---|---|---|---|\n| 01 | Planejamento inicial | Concluído | 10/09 |\n| 02 | Desenvolvimento backend | Em andamento | 25/09 |\n| 03 | Homologação final | Pendente | 05/10 |\n\n`;
    applyFormatting(tableMarkdown, '');
  };

  // Keyboard Shortcuts (Ctrl+S, Ctrl+B, Ctrl+I)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      onSave();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      applyFormatting('**', '**');
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'i') {
      e.preventDefault();
      applyFormatting('*', '*');
    } else if (e.key === 'Tab') {
      e.preventDefault();
      applyFormatting('  ', '');
    }
  };

  return (
    <main 
      id="main-editor-container"
      className="flex-1 flex flex-col h-full bg-slate-100/70 overflow-hidden"
    >
      {/* Top Toolbar */}
      <div 
        id="editor-toolbar"
        className="bg-white border-b border-slate-200 px-4 py-2 flex flex-wrap items-center gap-1 shrink-0 select-none shadow-2xs"
      >
        {/* Undo / Redo */}
        <div className="flex items-center gap-0.5 pr-2 border-r border-slate-200">
          <button
            id="toolbar-undo-btn"
            onClick={handleUndo}
            disabled={historyIndex <= 0}
            title="Desfazer (Ctrl+Z)"
            className="p-1.5 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
          >
            <Undo className="w-4 h-4" />
          </button>
          <button
            id="toolbar-redo-btn"
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
            title="Refazer (Ctrl+Y)"
            className="p-1.5 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
          >
            <Redo className="w-4 h-4" />
          </button>
        </div>

        {/* Headings */}
        <div className="flex items-center gap-0.5 px-2 border-r border-slate-200">
          <button
            id="toolbar-h1-btn"
            onClick={() => applyLinePrefix('# ')}
            title="Título Principal (H1)"
            className="p-1.5 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors"
          >
            <Heading1 className="w-4 h-4" />
          </button>
          <button
            id="toolbar-h2-btn"
            onClick={() => applyLinePrefix('## ')}
            title="Subtítulo de Seção (H2)"
            className="p-1.5 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors"
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <button
            id="toolbar-h3-btn"
            onClick={() => applyLinePrefix('### ')}
            title="Sub-seção (H3)"
            className="p-1.5 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors"
          >
            <Heading3 className="w-4 h-4" />
          </button>
        </div>

        {/* Basic formatting */}
        <div className="flex items-center gap-0.5 px-2 border-r border-slate-200">
          <button
            id="toolbar-bold-btn"
            onClick={() => applyFormatting('**', '**')}
            title="Negrito (Ctrl+B)"
            className="p-1.5 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            id="toolbar-italic-btn"
            onClick={() => applyFormatting('*', '*')}
            title="Itálico (Ctrl+I)"
            className="p-1.5 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            id="toolbar-strike-btn"
            onClick={() => applyFormatting('~~', '~~')}
            title="Tachado"
            className="p-1.5 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors"
          >
            <Strikethrough className="w-4 h-4" />
          </button>
          <button
            id="toolbar-code-btn"
            onClick={() => applyFormatting('`', '`')}
            title="Código Inline"
            className="p-1.5 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors"
          >
            <Code className="w-4 h-4" />
          </button>
        </div>

        {/* Lists & Blocks */}
        <div className="flex items-center gap-0.5 px-2 border-r border-slate-200">
          <button
            id="toolbar-bullet-list-btn"
            onClick={() => applyLinePrefix('- ')}
            title="Lista com Marcadores"
            className="p-1.5 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            id="toolbar-number-list-btn"
            onClick={() => applyLinePrefix('1. ')}
            title="Lista Numerada"
            className="p-1.5 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors"
          >
            <ListOrdered className="w-4 h-4" />
          </button>
          <button
            id="toolbar-quote-btn"
            onClick={() => applyLinePrefix('> ')}
            title="Citação em Destaque"
            className="p-1.5 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors"
          >
            <Quote className="w-4 h-4" />
          </button>
          <button
            id="toolbar-divider-btn"
            onClick={() => applyFormatting('\n\n---\n\n', '')}
            title="Linha Divisória"
            className="p-1.5 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            id="toolbar-table-btn"
            onClick={insertTable}
            title="Inserir Tabela Estruturada"
            className="p-1.5 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors"
          >
            <Table className="w-4 h-4" />
          </button>
        </div>

        {/* AI Selection Button */}
        {selection.trim().length > 0 && (
          <button
            id="toolbar-ai-selection-btn"
            onClick={onOpenAi}
            className="ml-auto flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 rounded-md text-xs font-semibold animate-in fade-in transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Melhorar seleção com IA</span>
          </button>
        )}
      </div>

      {/* Main Canvas (Paper sheet feel) */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex justify-center">
        <div className="w-full max-w-3xl bg-white rounded-xl shadow-md border border-slate-200/80 min-h-[85vh] p-8 sm:p-14 flex flex-col transition-shadow">
          <textarea
            ref={textareaRef}
            id="document-main-textarea"
            value={document.bodyText}
            onChange={(e) => updateContentWithHistory(e.target.value)}
            onSelect={handleSelect}
            onKeyDown={handleKeyDown}
            placeholder="Comece a escrever seu documento aqui..."
            className="w-full flex-1 resize-none bg-transparent border-0 focus:outline-hidden text-slate-800 text-base sm:text-base leading-relaxed font-sans placeholder-slate-400 selection:bg-indigo-100 selection:text-indigo-900"
            spellCheck={true}
          />
        </div>
      </div>

      {/* Bottom Status & Metrics Bar */}
      <div 
        id="editor-status-bar"
        className="h-8 bg-white border-t border-slate-200 px-4 flex items-center justify-between text-[11px] text-slate-500 shrink-0 select-none"
      >
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            <span><strong>{metrics.words}</strong> palavras</span>
          </span>
          <span>•</span>
          <span><strong>{metrics.characters}</strong> caracteres</span>
          <span>•</span>
          <span><strong>{metrics.paragraphs}</strong> parágrafos</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>~{metrics.readingTime} min de leitura</span>
          </span>
          <span className="hidden sm:inline text-slate-300">|</span>
          <span className="hidden sm:inline text-slate-400">Atalhos: <strong>Ctrl+S</strong> (Salvar)</span>
        </div>
      </div>
    </main>
  );
};
