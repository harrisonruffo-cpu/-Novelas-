import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Printer, 
  Code, 
  FileCode, 
  X, 
  Check, 
  ExternalLink,
  Copy
} from 'lucide-react';
import { DocumentContent } from '../types';

interface ExportModalProps {
  isOpen: boolean;
  doc: DocumentContent;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, doc, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportMarkdown = () => {
    const cleanTitle = (doc.title || 'documento').toLowerCase().replace(/[^a-z0-9]/gi, '_');
    downloadFile(doc.bodyText, `${cleanTitle}.md`, 'text/markdown;charset=utf-8;');
  };

  const handleExportTxt = () => {
    const cleanTitle = (doc.title || 'documento').toLowerCase().replace(/[^a-z0-9]/gi, '_');
    const plainText = doc.bodyText.replace(/[#*`_~]/g, '');
    downloadFile(plainText, `${cleanTitle}.txt`, 'text/plain;charset=utf-8;');
  };

  const handleExportHtml = () => {
    const cleanTitle = (doc.title || 'documento').toLowerCase().replace(/[^a-z0-9]/gi, '_');
    const htmlContent = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>${doc.title}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; max-width: 800px; margin: 40px auto; padding: 0 20px; color: #1e293b; }
    h1 { font-size: 2em; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; }
    h2 { font-size: 1.5em; margin-top: 24px; }
    pre { background: #f1f5f9; padding: 12px; border-radius: 6px; overflow-x: auto; }
    blockquote { border-left: 4px solid #6366f1; margin: 0; padding-left: 16px; color: #64748b; }
    hr { border: none; border-top: 1px solid #e2e8f0; margin: 24px 0; }
  </style>
</head>
<body>
  ${doc.bodyText.replace(/\n\n/g, '<br><br>')}
</body>
</html>`;
    downloadFile(htmlContent, `${cleanTitle}.html`, 'text/html;charset=utf-8;');
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>${doc.title}</title>
          <style>
            body { font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5; padding: 2cm; }
            h1 { font-size: 18pt; margin-bottom: 12pt; text-align: center; }
            h2 { font-size: 14pt; margin-top: 18pt; margin-bottom: 6pt; }
            p { margin-bottom: 8pt; text-align: justify; }
          </style>
        </head>
        <body>
          <h1>${doc.title}</h1>
          <div>${doc.bodyText.replace(/\n/g, '<br>')}</div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(doc.bodyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div 
      id="export-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200"
    >
      <div 
        id="export-modal-container"
        className="w-full max-w-lg bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden"
      >
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div>
            <h3 id="export-modal-title" className="text-base font-semibold text-slate-900">
              Exportar e Compartilhar Documento
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Escolha o formato de saída desejado</p>
          </div>
          <button
            id="export-modal-close-btn"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* PDF / Print */}
            <button
              id="export-btn-pdf"
              onClick={handlePrint}
              className="flex items-start gap-3 p-3.5 border border-slate-200 rounded-lg hover:border-indigo-500 hover:bg-indigo-50/40 text-left transition-all group"
            >
              <div className="p-2 rounded-md bg-red-50 text-red-600 group-hover:bg-red-100 transition-colors">
                <Printer className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-sm font-semibold text-slate-800">Imprimir / Salvar PDF</span>
                <span className="block text-xs text-slate-500 mt-0.5">Formatação A4 pronta para impressão</span>
              </div>
            </button>

            {/* Markdown */}
            <button
              id="export-btn-markdown"
              onClick={handleExportMarkdown}
              className="flex items-start gap-3 p-3.5 border border-slate-200 rounded-lg hover:border-indigo-500 hover:bg-indigo-50/40 text-left transition-all group"
            >
              <div className="p-2 rounded-md bg-indigo-50 text-indigo-600 group-hover:bg-indigo-100 transition-colors">
                <FileCode className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-sm font-semibold text-slate-800">Markdown (.md)</span>
                <span className="block text-xs text-slate-500 mt-0.5">Preserva títulos, listas e tabelas</span>
              </div>
            </button>

            {/* Plain text */}
            <button
              id="export-btn-txt"
              onClick={handleExportTxt}
              className="flex items-start gap-3 p-3.5 border border-slate-200 rounded-lg hover:border-indigo-500 hover:bg-indigo-50/40 text-left transition-all group"
            >
              <div className="p-2 rounded-md bg-slate-100 text-slate-600 group-hover:bg-slate-200 transition-colors">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-sm font-semibold text-slate-800">Texto Puro (.txt)</span>
                <span className="block text-xs text-slate-500 mt-0.5">Sem formatação para máxima portabilidade</span>
              </div>
            </button>

            {/* HTML */}
            <button
              id="export-btn-html"
              onClick={handleExportHtml}
              className="flex items-start gap-3 p-3.5 border border-slate-200 rounded-lg hover:border-indigo-500 hover:bg-indigo-50/40 text-left transition-all group"
            >
              <div className="p-2 rounded-md bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100 transition-colors">
                <Code className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-sm font-semibold text-slate-800">HTML (.html)</span>
                <span className="block text-xs text-slate-500 mt-0.5">Página web formatada e estilizada</span>
              </div>
            </button>
          </div>

          {/* Quick Copy to Clipboard */}
          <div className="pt-2">
            <button
              id="export-btn-copy-clipboard"
              onClick={handleCopyText}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700">Copiado para a área de transferência!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-500" />
                  <span>Copiar todo o texto para a Área de Transferência</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end px-5 py-4 bg-slate-50 border-t border-slate-100">
          <button
            id="export-modal-done-btn"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
