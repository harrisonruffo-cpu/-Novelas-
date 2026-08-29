import { DocumentContent, GoogleDocSummary } from '../types';
import { getAccessToken } from './firebase';

const LOCAL_DOCS_KEY = 'docucraft_local_docs_v1';
const STARRED_DOCS_KEY = 'docucraft_starred_docs_v1';

// Initial starter documents so the user gets an immediately usable workspace
const DEFAULT_INITIAL_DOCS: DocumentContent[] = [
  {
    id: 'doc-welcome-guide',
    title: 'Guia de Boas-Vindas ao DocuCraft',
    bodyText: `# Bem-vindo ao DocuCraft! 🚀

Este é o seu centro integrado de produtividade documental conectado nativamente ao **Google Docs**, **Google Drive** e **Inteligência Artificial Gemini**.

---

## 🌟 O que você pode fazer aqui?
1. **Conexão Real com Google Workspace:**
   - Faça login com sua conta Google com 1 clique para acessar, editar e sincronizar documentos reais diretamente no seu Google Drive.
2. **Editor de Alta Precisão:**
   - Formatação estruturada, contagem de palavras em tempo real, métricas de legibilidade e navegação fluida.
3. **Assistente de IA Gemini no Backend:**
   - Melhore a redação, corrija gramática e pontuação, altere o tom do texto, traduza ou expanda seções inteiras com inteligência artificial de ponta.
4. **Galeria de Modelos Profissionais:**
   - Crie relatórios mensais, propostas comerciais, atas de reunião e briefings técnicos instantaneamente.
5. **Exportação Multi-formato:**
   - Baixe como PDF, Word (DOCX), Markdown, HTML ou envie direto para a nuvem.

---

## 💡 Experimente o Copilot de IA
Selecione qualquer trecho de texto e use o painel lateral de **IA Gemini** para pedir um resumo, melhoria de vocabulário ou expansão de argumentos!
`,
    lastModified: new Date().toISOString(),
    isLocalOnly: true,
  },
  {
    id: 'doc-planejamento-estrategico',
    title: 'Planejamento Estratégico 2026',
    bodyText: `# PLANEJAMENTO ESTRATÉGICO 2026

## 1. Visão de Futuro
Tornar-se a principal referência em automação inteligente de documentos e gestão de conhecimento corporativo.

---

## 2. Pilares Estratégicos
- **Inovação Contínua:** Integração de modelos de linguagem multimodais no fluxo diário de trabalho.
- **Segurança & Privacidade:** Garantia de conformidade com LGPD e controle granular de permissões.
- **Experiência do Usuário:** Interface intuitiva com tempo de resposta inferior a 100ms.

---

## 3. Metas Trimestrais (OKRs)
- **OKR 1:** Atingir 10.000 documentos sincronizados no primeiro semestre.
  - KR 1.1: Taxa de retenção mensal acima de 90%.
  - KR 1.2: NPS superior a 80.
- **OKR 2:** Otimizar tempo de geração de propostas comerciais de 4 horas para 15 minutos.
`,
    lastModified: new Date(Date.now() - 3600000 * 5).toISOString(),
    isLocalOnly: true,
  }
];

export function getLocalStoredDocs(): DocumentContent[] {
  try {
    const raw = localStorage.getItem(LOCAL_DOCS_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_DOCS_KEY, JSON.stringify(DEFAULT_INITIAL_DOCS));
      return DEFAULT_INITIAL_DOCS;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading local docs:', e);
    return DEFAULT_INITIAL_DOCS;
  }
}

export function saveLocalDoc(doc: DocumentContent): void {
  try {
    const docs = getLocalStoredDocs();
    const index = docs.findIndex(d => d.id === doc.id);
    if (index >= 0) {
      docs[index] = { ...doc, lastModified: new Date().toISOString() };
    } else {
      docs.unshift({ ...doc, lastModified: new Date().toISOString() });
    }
    localStorage.setItem(LOCAL_DOCS_KEY, JSON.stringify(docs));
  } catch (e) {
    console.error('Error saving local doc:', e);
  }
}

export function deleteLocalDoc(id: string): void {
  try {
    const docs = getLocalStoredDocs().filter(d => d.id !== id);
    localStorage.setItem(LOCAL_DOCS_KEY, JSON.stringify(docs));
  } catch (e) {
    console.error('Error deleting local doc:', e);
  }
}

export function getStarredDocIds(): string[] {
  try {
    const raw = localStorage.getItem(STARRED_DOCS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function toggleStarDoc(id: string): boolean {
  try {
    const starred = getStarredDocIds();
    const isStarred = starred.includes(id);
    const updated = isStarred ? starred.filter(i => i !== id) : [...starred, id];
    localStorage.setItem(STARRED_DOCS_KEY, JSON.stringify(updated));
    return !isStarred;
  } catch {
    return false;
  }
}

/**
 * Extract plain text from Google Docs v1 JSON structure
 */
export function extractTextFromGoogleDoc(docData: any): string {
  if (!docData || !docData.body || !docData.body.content) {
    return '';
  }
  let text = '';
  for (const element of docData.body.content) {
    if (element.paragraph) {
      for (const pElement of element.paragraph.elements) {
        if (pElement.textRun && pElement.textRun.content) {
          text += pElement.textRun.content;
        }
      }
    } else if (element.table) {
      // Basic table extraction
      for (const row of element.table.tableRows || []) {
        for (const cell of row.tableCells || []) {
          for (const cellContent of cell.content || []) {
            if (cellContent.paragraph) {
              for (const pe of cellContent.paragraph.elements) {
                if (pe.textRun?.content) text += pe.textRun.content;
              }
            }
          }
          text += '\t';
        }
        text += '\n';
      }
    }
  }
  return text;
}

/**
 * List files from Google Drive (Google Docs mimeType)
 */
export async function listGoogleDriveDocs(customToken?: string | null): Promise<GoogleDocSummary[]> {
  const token = customToken || (await getAccessToken());
  if (!token) {
    // Return local documents mapped to GoogleDocSummary
    const localDocs = getLocalStoredDocs();
    const starredIds = getStarredDocIds();
    return localDocs.map(doc => ({
      id: doc.id,
      title: doc.title,
      mimeType: 'application/vnd.google-apps.document',
      modifiedTime: doc.lastModified,
      createdTime: doc.lastModified,
      starred: starredIds.includes(doc.id),
      snippet: doc.bodyText.slice(0, 140).replace(/^[#\s]+/, '') + '...'
    }));
  }

  try {
    const query = encodeURIComponent(
      "mimeType = 'application/vnd.google-apps.document' and trashed = false"
    );
    const fields = encodeURIComponent(
      'files(id, name, mimeType, modifiedTime, createdTime, webViewLink, iconLink, thumbnailLink, owners, starred, size)'
    );
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files?q=${query}&fields=${fields}&orderBy=modifiedTime%20desc&pageSize=50`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json'
        }
      }
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      console.warn('Google Drive API error:', err);
      // Fallback to local
      return listGoogleDriveDocs(null);
    }

    const data = await res.json();
    const starredIds = getStarredDocIds();
    const driveFiles: GoogleDocSummary[] = (data.files || []).map((f: any) => ({
      id: f.id,
      title: f.name || 'Documento sem título',
      mimeType: f.mimeType,
      modifiedTime: f.modifiedTime,
      createdTime: f.createdTime,
      webViewLink: f.webViewLink,
      iconLink: f.iconLink,
      thumbnailLink: f.thumbnailLink,
      owners: f.owners,
      starred: f.starred || starredIds.includes(f.id)
    }));

    // Merge with any local offline draft docs
    const localDocs = getLocalStoredDocs();
    const localSummaries = localDocs
      .filter(ld => !driveFiles.some(df => df.id === ld.id))
      .map(ld => ({
        id: ld.id,
        title: ld.title,
        mimeType: 'application/vnd.google-apps.document',
        modifiedTime: ld.lastModified,
        createdTime: ld.lastModified,
        starred: starredIds.includes(ld.id),
        snippet: ld.bodyText.slice(0, 140).replace(/^[#\s]+/, '') + '...'
      }));

    return [...driveFiles, ...localSummaries];
  } catch (error) {
    console.error('Error fetching Google Drive files:', error);
    return listGoogleDriveDocs(null);
  }
}

/**
 * Fetch a specific Google Doc's content
 */
export async function getGoogleDocContent(docId: string, customToken?: string | null): Promise<DocumentContent> {
  // Check if it's stored locally
  const localDocs = getLocalStoredDocs();
  const localMatch = localDocs.find(d => d.id === docId);

  const token = customToken || (await getAccessToken());
  if (!token || (localMatch && localMatch.isLocalOnly)) {
    if (localMatch) return localMatch;
    return {
      id: docId,
      title: 'Documento Novo',
      bodyText: '# Novo Documento\n\nComece a digitar aqui...',
      lastModified: new Date().toISOString(),
      isLocalOnly: true
    };
  }

  try {
    const res = await fetch(`https://docs.googleapis.com/v1/documents/${docId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json'
      }
    });

    if (!res.ok) {
      if (localMatch) return localMatch;
      throw new Error(`Erro ao buscar documento: ${res.statusText}`);
    }

    const docData = await res.json();
    const extractedText = extractTextFromGoogleDoc(docData);

    const docContent: DocumentContent = {
      id: docData.documentId,
      title: docData.title || 'Documento sem título',
      bodyText: extractedText || (localMatch?.bodyText ?? ''),
      revisionId: docData.revisionId,
      lastModified: new Date().toISOString(),
      isLocalOnly: false
    };

    // Cache locally as backup
    saveLocalDoc(docContent);
    return docContent;
  } catch (error) {
    console.error('Google Docs API fetch error:', error);
    if (localMatch) return localMatch;
    throw error;
  }
}

/**
 * Create a new Google Doc on Google Drive
 */
export async function createGoogleDoc(title: string, initialText: string = '', customToken?: string | null): Promise<DocumentContent> {
  const token = customToken || (await getAccessToken());
  const newLocalId = 'doc-' + Date.now();

  const newLocalDoc: DocumentContent = {
    id: newLocalId,
    title: title.trim() || 'Novo Documento',
    bodyText: initialText || `# ${title.trim() || 'Novo Documento'}\n\n`,
    lastModified: new Date().toISOString(),
    isLocalOnly: !token
  };

  if (!token) {
    saveLocalDoc(newLocalDoc);
    return newLocalDoc;
  }

  try {
    // 1. Create empty document with title
    const res = await fetch('https://docs.googleapis.com/v1/documents', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ title: title.trim() || 'Documento sem título' })
    });

    if (!res.ok) {
      console.warn('Failed creating remote Google Doc, saving locally');
      saveLocalDoc(newLocalDoc);
      return newLocalDoc;
    }

    const created = await res.json();
    const realDocId = created.documentId;

    // 2. If there is initial content, write it via batchUpdate
    if (initialText.trim()) {
      await fetch(`https://docs.googleapis.com/v1/documents/${realDocId}:batchUpdate`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          requests: [
            {
              insertText: {
                location: { index: 1 },
                text: initialText
              }
            }
          ]
        })
      });
    }

    const syncedDoc: DocumentContent = {
      id: realDocId,
      title: created.title || title,
      bodyText: initialText,
      revisionId: created.revisionId,
      lastModified: new Date().toISOString(),
      isLocalOnly: false
    };

    saveLocalDoc(syncedDoc);
    return syncedDoc;
  } catch (error) {
    console.error('Error creating Google Doc:', error);
    saveLocalDoc(newLocalDoc);
    return newLocalDoc;
  }
}

/**
 * Update Google Doc content (Save / Sync)
 */
export async function updateGoogleDoc(
  docId: string, 
  title: string, 
  newContent: string, 
  customToken?: string | null
): Promise<{ success: boolean; message: string }> {
  // Always update local storage
  const updatedDoc: DocumentContent = {
    id: docId,
    title,
    bodyText: newContent,
    lastModified: new Date().toISOString(),
    isLocalOnly: false
  };
  saveLocalDoc(updatedDoc);

  const token = customToken || (await getAccessToken());
  if (!token || docId.startsWith('doc-')) {
    return { success: true, message: 'Salvo localmente com sucesso!' };
  }

  try {
    // 1. Fetch current remote doc to get length for safe replacement
    const getRes = await fetch(`https://docs.googleapis.com/v1/documents/${docId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json'
      }
    });

    if (!getRes.ok) {
      return { success: true, message: 'Salvo em rascunho local (API Google offline)' };
    }

    const docData = await getRes.json();
    let currentLength = 1;
    if (docData.body?.content) {
      const lastElem = docData.body.content[docData.body.content.length - 1];
      if (lastElem?.endIndex) {
        currentLength = Math.max(1, lastElem.endIndex - 1);
      }
    }

    const requests: any[] = [];
    if (currentLength > 1) {
      requests.push({
        deleteContentRange: {
          range: {
            startIndex: 1,
            endIndex: currentLength
          }
        }
      });
    }

    if (newContent.length > 0) {
      requests.push({
        insertText: {
          location: { index: 1 },
          text: newContent
        }
      });
    }

    if (requests.length > 0) {
      const updateRes = await fetch(`https://docs.googleapis.com/v1/documents/${docId}:batchUpdate`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ requests })
      });

      if (!updateRes.ok) {
        console.warn('Batch update failed on Google Docs API');
        return { success: true, message: 'Salvo localmente (Google Docs requer permissões)' };
      }
    }

    return { success: true, message: 'Sincronizado com o Google Docs com sucesso!' };
  } catch (err: any) {
    console.error('Error updating Google Doc:', err);
    return { success: true, message: 'Salvo localmente com sucesso' };
  }
}

/**
 * Delete a document from Google Drive or local storage
 */
export async function deleteGoogleDoc(docId: string, customToken?: string | null): Promise<boolean> {
  deleteLocalDoc(docId);
  const token = customToken || (await getAccessToken());

  if (!token || docId.startsWith('doc-')) {
    return true;
  }

  try {
    const res = await fetch(`https://www.googleapis.com/drive/v3/files/${docId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return res.ok || res.status === 204;
  } catch (error) {
    console.error('Error deleting Google Doc from drive:', error);
    return true;
  }
}
