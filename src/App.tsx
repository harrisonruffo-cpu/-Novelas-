import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { Editor } from './components/Editor';
import { AiAssistant } from './components/AiAssistant';
import { TemplatesModal } from './components/TemplatesModal';
import { ExportModal } from './components/ExportModal';
import { ConfirmModal } from './components/ConfirmModal';
import { 
  listGoogleDriveDocs, 
  getGoogleDocContent, 
  createGoogleDoc, 
  updateGoogleDoc, 
  deleteGoogleDoc,
  toggleStarDoc
} from './lib/googleDocsApi';
import { 
  initAuth, 
  signInWithGoogle, 
  logoutGoogle, 
  setAccessTokenManually 
} from './lib/firebase';
import { DocumentContent, GoogleDocSummary, UserProfile } from './types';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function App() {
  const [documents, setDocuments] = useState<GoogleDocSummary[]>([]);
  const [activeDoc, setActiveDoc] = useState<DocumentContent | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isGoogleConnected, setIsGoogleConnected] = useState(false);
  const [authToken, setAuthToken] = useState<string | null>(null);

  // UI Panels state
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [selectedTextForAi, setSelectedTextForAi] = useState('');

  // Toast Notification
  const [toast, setToast] = useState<{ id: number; message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Confirmation Modal state
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    isDestructive?: boolean;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  });

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 4000);
  };

  // Load documents list
  const loadDocuments = useCallback(async (token?: string | null) => {
    try {
      const docs = await listGoogleDriveDocs(token);
      setDocuments(docs);
      return docs;
    } catch (err) {
      console.error('Error loading documents:', err);
      return [];
    }
  }, []);

  // Initialize Auth & Documents
  useEffect(() => {
    const unsubscribe = initAuth(
      async (firebaseUser, token) => {
        if (firebaseUser) {
          setUser({
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName,
            email: firebaseUser.email,
            photoURL: firebaseUser.photoURL
          });
          if (token) {
            setAuthToken(token);
            setIsGoogleConnected(true);
          }
          const loadedDocs = await loadDocuments(token);
          if (loadedDocs.length > 0 && !activeDoc) {
            const first = await getGoogleDocContent(loadedDocs[0].id, token);
            setActiveDoc(first);
          }
        }
      },
      async () => {
        setUser(null);
        setAuthToken(null);
        setIsGoogleConnected(false);
        const localDocs = await loadDocuments(null);
        if (localDocs.length > 0 && !activeDoc) {
          const first = await getGoogleDocContent(localDocs[0].id, null);
          setActiveDoc(first);
        }
      }
    );

    // Initial load for immediate interaction
    loadDocuments(null).then(async (docs) => {
      if (docs.length > 0 && !activeDoc) {
        const initial = await getGoogleDocContent(docs[0].id, null);
        setActiveDoc(initial);
      }
    });

    return () => unsubscribe();
  }, [loadDocuments]);

  // Handle document selection
  const handleSelectDoc = async (id: string) => {
    if (hasUnsavedChanges && activeDoc) {
      // Auto-save prior doc before switching
      await handleSaveDoc();
    }

    try {
      const doc = await getGoogleDocContent(id, authToken);
      setActiveDoc(doc);
      setHasUnsavedChanges(false);
      setSelectedTextForAi('');
    } catch (err) {
      showToast('Erro ao carregar o documento selecionado', 'error');
    }
  };

  // Create new blank document
  const handleCreateNewDoc = async () => {
    try {
      const newDoc = await createGoogleDoc('Documento sem título', '# Novo Documento\n\nComece a escrever aqui...', authToken);
      await loadDocuments(authToken);
      setActiveDoc(newDoc);
      setHasUnsavedChanges(false);
      showToast('Novo documento criado com sucesso!');
    } catch (err) {
      showToast('Erro ao criar documento', 'error');
    }
  };

  // Create document from template
  const handleSelectTemplate = async (title: string, content: string) => {
    try {
      const newDoc = await createGoogleDoc(title, content, authToken);
      await loadDocuments(authToken);
      setActiveDoc(newDoc);
      setHasUnsavedChanges(false);
      showToast(`Documento "${title}" criado a partir do modelo!`);
    } catch (err) {
      showToast('Erro ao aplicar modelo', 'error');
    }
  };

  // Save active document
  const handleSaveDoc = async () => {
    if (!activeDoc) return;
    setIsSaving(true);

    try {
      const res = await updateGoogleDoc(activeDoc.id, activeDoc.title, activeDoc.bodyText, authToken);
      setHasUnsavedChanges(false);
      await loadDocuments(authToken);
      showToast(res.message);
    } catch (err) {
      showToast('Erro ao salvar documento', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Delete document (Mandatory Confirmation Dialog)
  const handleDeleteDoc = (id: string, title: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Excluir Documento',
      message: `Tem certeza que deseja excluir o documento "${title || 'Sem título'}"? Esta ação removerá o arquivo e não poderá ser desfeita.`,
      confirmLabel: 'Excluir Documento',
      isDestructive: true,
      onConfirm: async () => {
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
        try {
          await deleteGoogleDoc(id, authToken);
          const remaining = await loadDocuments(authToken);
          showToast(`Documento "${title}" excluído com sucesso.`);
          if (activeDoc?.id === id) {
            if (remaining.length > 0) {
              const next = await getGoogleDocContent(remaining[0].id, authToken);
              setActiveDoc(next);
            } else {
              handleCreateNewDoc();
            }
          }
        } catch (err) {
          showToast('Erro ao excluir documento', 'error');
        }
      }
    });
  };

  // Star / Favorite toggle
  const handleToggleStar = (id: string) => {
    toggleStarDoc(id);
    setDocuments(prev => prev.map(d => d.id === id ? { ...d, starred: !d.starred } : d));
  };

  // Google Sign-In trigger
  const handleSignInGoogle = async () => {
    try {
      const res = await signInWithGoogle();
      if (res) {
        setUser({
          uid: res.user.uid,
          displayName: res.user.displayName,
          email: res.user.email,
          photoURL: res.user.photoURL
        });
        setAuthToken(res.accessToken);
        setIsGoogleConnected(true);
        await loadDocuments(res.accessToken);
        showToast('Conectado ao Google Docs com sucesso!');
      }
    } catch (err: any) {
      console.warn('Login note:', err);
      showToast('Para sincronização direta em nuvem, autorize a conta Google.', 'info');
    }
  };

  // Google Sign-Out
  const handleSignOutGoogle = async () => {
    await logoutGoogle();
    setUser(null);
    setAuthToken(null);
    setIsGoogleConnected(false);
    await loadDocuments(null);
    showToast('Desconectado da conta Google.');
  };

  // Content edit in textarea
  const handleChangeContent = (newText: string) => {
    if (!activeDoc) return;
    setActiveDoc(prev => prev ? { ...prev, bodyText: newText } : null);
    setHasUnsavedChanges(true);
  };

  // Title edit in header
  const handleTitleChange = (newTitle: string) => {
    if (!activeDoc) return;
    setActiveDoc(prev => prev ? { ...prev, title: newTitle } : null);
    setHasUnsavedChanges(true);
  };

  // Apply AI Generated Text to Document
  const handleApplyAiText = (generatedText: string, mode: 'replace' | 'append' | 'prepend') => {
    if (!activeDoc) return;

    if (mode === 'replace') {
      if (selectedTextForAi.trim().length > 0 && activeDoc.bodyText.includes(selectedTextForAi)) {
        const updated = activeDoc.bodyText.replace(selectedTextForAi, generatedText);
        handleChangeContent(updated);
      } else {
        handleChangeContent(generatedText);
      }
    } else if (mode === 'append') {
      handleChangeContent(activeDoc.bodyText + '\n\n' + generatedText);
    } else if (mode === 'prepend') {
      handleChangeContent(generatedText + '\n\n' + activeDoc.bodyText);
    }
    showToast('Texto da IA aplicado com sucesso!');
  };

  return (
    <div id="docucraft-root-app" className="flex flex-col h-screen w-screen bg-slate-50 overflow-hidden text-slate-900 font-sans">
      {/* Top Application Bar */}
      <Header
        title={activeDoc?.title || ''}
        onTitleChange={handleTitleChange}
        onSave={handleSaveDoc}
        isSaving={isSaving}
        hasUnsavedChanges={hasUnsavedChanges}
        isGoogleSynced={!activeDoc?.id.startsWith('doc-')}
        onToggleSidebar={() => setIsSidebarOpen(prev => !prev)}
        onToggleAi={() => setIsAiOpen(prev => !prev)}
        isAiOpen={isAiOpen}
        onOpenTemplates={() => setIsTemplatesOpen(true)}
        onOpenExport={() => setIsExportOpen(true)}
        user={user}
        onSignInWithGoogle={handleSignInGoogle}
        onSignOut={handleSignOutGoogle}
        docWebViewLink={documents.find(d => d.id === activeDoc?.id)?.webViewLink}
      />

      {/* Main Workspace Layout */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Sidebar Document Navigator */}
        {isSidebarOpen && (
          <Sidebar
            documents={documents}
            activeDocId={activeDoc?.id || ''}
            onSelectDoc={handleSelectDoc}
            onCreateNewDoc={handleCreateNewDoc}
            onOpenTemplates={() => setIsTemplatesOpen(true)}
            onDeleteDoc={handleDeleteDoc}
            onToggleStar={handleToggleStar}
            isConnectedWithGoogle={isGoogleConnected}
            onSignInWithGoogle={handleSignInGoogle}
          />
        )}

        {/* Center Document Canvas / Editor */}
        {activeDoc ? (
          <Editor
            document={activeDoc}
            onChangeContent={handleChangeContent}
            onSelectTextForAi={(text) => setSelectedTextForAi(text)}
            onOpenAi={() => setIsAiOpen(true)}
            onSave={handleSaveDoc}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center bg-slate-100/50">
            <p className="text-sm text-slate-400">Nenhum documento aberto.</p>
          </div>
        )}

        {/* Right Gemini AI Copilot Panel */}
        {isAiOpen && activeDoc && (
          <AiAssistant
            isOpen={isAiOpen}
            onClose={() => setIsAiOpen(false)}
            document={activeDoc}
            selectedText={selectedTextForAi}
            onApplyText={handleApplyAiText}
          />
        )}
      </div>

      {/* Modals */}
      <TemplatesModal
        isOpen={isTemplatesOpen}
        onClose={() => setIsTemplatesOpen(false)}
        onSelectTemplate={handleSelectTemplate}
      />

      {activeDoc && (
        <ExportModal
          isOpen={isExportOpen}
          doc={activeDoc}
          onClose={() => setIsExportOpen(false)}
        />
      )}

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmLabel={confirmModal.confirmLabel}
        isDestructive={confirmModal.isDestructive}
        onConfirm={confirmModal.onConfirm}
        onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
      />

      {/* Floating Toast Notification */}
      {toast && (
        <div 
          id="app-toast-notification"
          className="fixed bottom-12 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-slate-900 text-white rounded-xl shadow-xl border border-slate-800 text-xs font-medium animate-in slide-in-from-bottom-5 duration-200"
        >
          {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
          {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />}
          {toast.type === 'info' && <Info className="w-4 h-4 text-indigo-400 shrink-0" />}
          <span>{toast.message}</span>
          <button 
            onClick={() => setToast(null)}
            className="ml-2 text-slate-400 hover:text-white p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
