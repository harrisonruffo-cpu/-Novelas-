import React from 'react';
import { 
  Menu, 
  Save, 
  Sparkles, 
  Download, 
  Check, 
  Cloud, 
  CloudOff, 
  RefreshCw, 
  LayoutTemplate,
  LogOut,
  User as UserIcon,
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import { UserProfile } from '../types';

interface HeaderProps {
  title: string;
  onTitleChange: (newTitle: string) => void;
  onSave: () => void;
  isSaving: boolean;
  hasUnsavedChanges: boolean;
  lastSavedTime?: string;
  isGoogleSynced: boolean;
  onToggleSidebar: () => void;
  onToggleAi: () => void;
  isAiOpen: boolean;
  onOpenTemplates: () => void;
  onOpenExport: () => void;
  user: UserProfile | null;
  onSignInWithGoogle: () => void;
  onSignOut: () => void;
  docWebViewLink?: string;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  onTitleChange,
  onSave,
  isSaving,
  hasUnsavedChanges,
  lastSavedTime,
  isGoogleSynced,
  onToggleSidebar,
  onToggleAi,
  isAiOpen,
  onOpenTemplates,
  onOpenExport,
  user,
  onSignInWithGoogle,
  onSignOut,
  docWebViewLink
}) => {
  return (
    <header 
      id="main-app-header"
      className="h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between gap-3 shrink-0 z-10 select-none shadow-2xs"
    >
      {/* Left side: Toggle & Title */}
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          id="header-toggle-sidebar-btn"
          onClick={onToggleSidebar}
          className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
          title="Alternar barra lateral de documentos"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Title Input & Save Status */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <input
            id="doc-title-input"
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Documento sem título"
            className="text-sm font-semibold text-slate-900 bg-transparent hover:bg-slate-100/70 focus:bg-white px-2 py-1 rounded-md border border-transparent focus:border-indigo-500 focus:outline-hidden max-w-xs sm:max-w-md truncate transition-all"
          />

          {/* Sync indicator */}
          <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-400">
            {isSaving ? (
              <span className="flex items-center gap-1 text-indigo-600 font-medium">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Salvando...</span>
              </span>
            ) : hasUnsavedChanges ? (
              <span className="flex items-center gap-1 text-amber-600 font-medium bg-amber-50 px-2 py-0.5 rounded-full text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                <span>Alterações não salvas</span>
              </span>
            ) : (
              <span className="flex items-center gap-1 text-slate-500 text-[11px]">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>{isGoogleSynced ? 'Salvo no Google Drive' : 'Salvo localmente'}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right side Actions */}
      <div className="flex items-center gap-2">
        {/* Open in Google Docs official link if available */}
        {docWebViewLink && (
          <a
            id="header-open-drive-link"
            href={docWebViewLink}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden lg:flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors"
            title="Abrir no Google Docs oficial"
          >
            <span>Ver no Docs</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}

        {/* Templates button */}
        <button
          id="header-templates-btn"
          onClick={onOpenTemplates}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
        >
          <LayoutTemplate className="w-3.5 h-3.5 text-indigo-600" />
          <span>Modelos</span>
        </button>

        {/* Export button */}
        <button
          id="header-export-btn"
          onClick={onOpenExport}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
        >
          <Download className="w-3.5 h-3.5 text-slate-500" />
          <span className="hidden sm:inline">Exportar</span>
        </button>

        {/* Save button */}
        <button
          id="header-save-doc-btn"
          onClick={onSave}
          disabled={isSaving}
          className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg shadow-2xs transition-colors"
        >
          <Save className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Salvar</span>
        </button>

        {/* AI Assistant Toggle */}
        <button
          id="header-toggle-ai-btn"
          onClick={onToggleAi}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shadow-2xs ${
            isAiOpen
              ? 'bg-indigo-600 text-white'
              : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>IA Copilot</span>
        </button>

        {/* Google User Auth Profile or Connect Button */}
        <div className="pl-2 border-l border-slate-200">
          {user ? (
            <div className="flex items-center gap-2">
              {user.photoURL ? (
                <img
                  id="user-avatar-img"
                  src={user.photoURL}
                  alt={user.displayName || 'Usuário'}
                  className="w-7 h-7 rounded-full border border-slate-300"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold">
                  {(user.displayName || user.email || 'U')[0].toUpperCase()}
                </div>
              )}
              <button
                id="header-signout-btn"
                onClick={onSignOut}
                title="Desconectar da conta Google"
                className="p-1.5 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              id="header-signin-google-btn"
              onClick={onSignInWithGoogle}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 rounded-lg text-xs font-semibold shadow-2xs transition-colors"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>
              <span className="hidden md:inline">Entrar com Google</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
