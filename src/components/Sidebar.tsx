import React, { useState } from 'react';
import { 
  FileText, 
  Plus, 
  Search, 
  Star, 
  Trash2, 
  ExternalLink, 
  Cloud, 
  CloudOff, 
  LayoutTemplate,
  Clock,
  Sparkles,
  ChevronRight,
  FolderOpen
} from 'lucide-react';
import { GoogleDocSummary } from '../types';

interface SidebarProps {
  documents: GoogleDocSummary[];
  activeDocId: string;
  onSelectDoc: (id: string) => void;
  onCreateNewDoc: () => void;
  onOpenTemplates: () => void;
  onDeleteDoc: (id: string, title: string) => void;
  onToggleStar: (id: string) => void;
  isConnectedWithGoogle: boolean;
  onSignInWithGoogle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  documents,
  activeDocId,
  onSelectDoc,
  onCreateNewDoc,
  onOpenTemplates,
  onDeleteDoc,
  onToggleStar,
  isConnectedWithGoogle,
  onSignInWithGoogle
}) => {
  const [filter, setFilter] = useState<'all' | 'starred' | 'recent'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDocs = documents.filter(doc => {
    const matchesSearch = doc.title.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (filter === 'starred') return !!doc.starred;
    return true;
  });

  const formatDate = (isoDate?: string) => {
    if (!isoDate) return 'Hoje';
    try {
      const d = new Date(isoDate);
      return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
    } catch {
      return 'Recente';
    }
  };

  return (
    <aside 
      id="main-sidebar"
      className="w-72 sm:w-80 bg-slate-900 text-slate-100 flex flex-col h-full shrink-0 border-r border-slate-800 selection:bg-indigo-500 selection:text-white"
    >
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/30">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
              DocuCraft
              <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                Google Docs
              </span>
            </h1>
            <p className="text-[11px] text-slate-400">Editor & Gestor Full-Stack</p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-3 space-y-2">
        <button
          id="sidebar-create-new-doc-btn"
          onClick={onCreateNewDoc}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-sm transition-all group cursor-pointer"
        >
          <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-200" />
          <span>Novo Documento</span>
        </button>

        <button
          id="sidebar-open-templates-btn"
          onClick={onOpenTemplates}
          className="w-full flex items-center justify-center gap-2 px-3 py-1.5 bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg text-xs font-medium border border-slate-700/60 transition-colors"
        >
          <LayoutTemplate className="w-3.5 h-3.5 text-indigo-400" />
          <span>Galeria de Modelos & IA</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="px-3 pb-2">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            id="sidebar-search-input"
            type="text"
            placeholder="Pesquisar documentos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-2.5 py-1.5 bg-slate-800/50 border border-slate-700/60 rounded-md text-xs text-slate-200 placeholder-slate-500 focus:outline-hidden focus:border-indigo-500 focus:bg-slate-800 transition-colors"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-slate-800 px-3 gap-1">
        <button
          id="sidebar-filter-all"
          onClick={() => setFilter('all')}
          className={`flex-1 py-1.5 text-[11px] font-medium border-b-2 text-center transition-colors ${
            filter === 'all'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Todos ({documents.length})
        </button>
        <button
          id="sidebar-filter-starred"
          onClick={() => setFilter('starred')}
          className={`flex-1 py-1.5 text-[11px] font-medium border-b-2 text-center transition-colors flex items-center justify-center gap-1 ${
            filter === 'starred'
              ? 'border-amber-400 text-amber-300'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Star className="w-3 h-3" />
          <span>Favoritos</span>
        </button>
      </div>

      {/* Document List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {filteredDocs.map((doc) => {
          const isActive = doc.id === activeDocId;
          const isGoogleSync = !doc.id.startsWith('doc-');

          return (
            <div
              key={doc.id}
              id={`doc-item-${doc.id}`}
              onClick={() => onSelectDoc(doc.id)}
              className={`group flex items-center justify-between p-2.5 rounded-lg text-xs cursor-pointer transition-all ${
                isActive
                  ? 'bg-indigo-600/20 text-white border border-indigo-500/40 shadow-xs'
                  : 'text-slate-300 hover:bg-slate-800/60 hover:text-white border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <FileText className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-medium truncate block" title={doc.title}>
                      {doc.title || 'Sem título'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-400">
                    <span>{formatDate(doc.modifiedTime)}</span>
                    <span>•</span>
                    {isGoogleSync ? (
                      <span className="text-emerald-400 flex items-center gap-0.5">
                        <Cloud className="w-2.5 h-2.5" /> Drive
                      </span>
                    ) : (
                      <span className="text-slate-400 flex items-center gap-0.5">
                        <CloudOff className="w-2.5 h-2.5" /> Local
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Icons */}
              <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  id={`doc-star-btn-${doc.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleStar(doc.id);
                  }}
                  title={doc.starred ? 'Remover dos favoritos' : 'Favoritar'}
                  className={`p-1 rounded hover:bg-slate-700/60 transition-colors ${
                    doc.starred ? 'text-amber-400 opacity-100' : 'text-slate-400 hover:text-amber-300'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${doc.starred ? 'fill-amber-400' : ''}`} />
                </button>

                {doc.webViewLink && (
                  <a
                    href={doc.webViewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    title="Abrir no Google Docs oficial"
                    className="p-1 text-slate-400 hover:text-indigo-300 rounded hover:bg-slate-700/60 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}

                <button
                  id={`doc-delete-btn-${doc.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteDoc(doc.id, doc.title);
                  }}
                  title="Excluir documento"
                  className="p-1 text-slate-400 hover:text-red-400 rounded hover:bg-slate-700/60 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}

        {filteredDocs.length === 0 && (
          <div className="p-6 text-center text-slate-500">
            <FolderOpen className="w-6 h-6 mx-auto mb-2 opacity-40" />
            <p className="text-xs">Nenhum documento encontrado.</p>
          </div>
        )}
      </div>

      {/* Google Workspace Connection Banner */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/60">
        {isConnectedWithGoogle ? (
          <div className="flex items-center justify-between text-[11px] text-slate-300">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Google Drive Conectado</span>
            </div>
            <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-1.5 py-0.5 rounded">
              Sincronizado
            </span>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] text-amber-300/90 font-medium">
              <CloudOff className="w-3.5 h-3.5 shrink-0" />
              <span>Modo Local / Rascunho</span>
            </div>
            <button
              id="sidebar-connect-google-btn"
              onClick={onSignInWithGoogle}
              className="w-full flex items-center justify-center gap-2 py-1.5 px-2.5 bg-white hover:bg-slate-100 text-slate-900 rounded-md text-[11px] font-semibold shadow-xs transition-colors"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>
              <span>Conectar Google Docs</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
