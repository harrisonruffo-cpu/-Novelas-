import express from 'express';
import cors from 'cors';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Lazy initialize Gemini AI client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
      aiClient = new GoogleGenAI({ apiKey });
    }
  }
  return aiClient;
}

// ---------------- API ROUTES ----------------

// Health check endpoint
app.get('/api/health', (req, res) => {
  const hasKey = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY';
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    aiAvailable: hasKey,
    version: '1.0.0',
    service: 'DocuCraft Google Docs Full-Stack API'
  });
});

// AI Assistant endpoint (Rewriting, summarizing, translating, tone adjustment, grammar fix)
app.post('/api/ai/assist', async (req, res) => {
  try {
    const { text, action, prompt, tone, language, context } = req.body;

    if (!text && !prompt) {
      return res.status(400).json({ error: 'Texto ou instrução é obrigatório.' });
    }

    const ai = getGeminiClient();

    if (!ai) {
      // Fallback smart responses if Gemini key is not yet configured
      return res.json({
        result: generateLocalFallbackAiResponse(action, text, prompt, tone, language),
        isFallback: true,
        notice: 'Resposta gerada pelo motor local. Configure a GEMINI_API_KEY para respostas de IA em tempo real.'
      });
    }

    let systemInstruction = 'Você é um assistente de redação e edição de documentos do Google Docs altamente qualificado, profissional, preciso e criativo. Escreva em português claro e bem estruturado por padrão, a menos que outro idioma seja solicitado.';

    let userPrompt = '';

    switch (action) {
      case 'grammar':
        userPrompt = `Revise e corrija todos os erros de ortografia, gramática, concordância e pontuação do seguinte texto, mantendo o estilo original e melhorando a fluidez:\n\n${text}`;
        break;
      case 'summarize':
        userPrompt = `Crie um resumo executivo claro, estruturado e com os pontos-chave (bullet points) do seguinte documento:\n\n${text}`;
        break;
      case 'expand':
        userPrompt = `Expanda e aprofunde o seguinte trecho, adicionando detalhes relevantes, argumentos consistentes e exemplos práticos para enriquecer o documento:\n\n${text}`;
        break;
      case 'rewrite':
        userPrompt = `Reescreva o seguinte texto para torná-lo mais elegante, claro, profissional e impactante:\n\n${text}`;
        break;
      case 'tone':
        userPrompt = `Reescreva o seguinte texto aplicando o tom "${tone || 'formal e executivo'}":\n\n${text}`;
        break;
      case 'translate':
        userPrompt = `Traduza o seguinte texto para o idioma "${language || 'inglês'}", mantendo a formatação e a naturalidade:\n\n${text}`;
        break;
      case 'action-items':
        userPrompt = `Extraia todos os itens acionáveis, tarefas, prazos e responsáveis mencionados no seguinte texto, em formato de checklist:\n\n${text}`;
        break;
      case 'chat':
      default:
        userPrompt = `Com base no contexto do documento abaixo, responda à seguinte solicitação: "${prompt}"\n\nContexto do documento:\n${context || text || 'Nenhum contexto adicional fornecido.'}`;
        break;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    const outputText = response.text || '';
    return res.json({
      result: outputText,
      isFallback: false
    });
  } catch (error: any) {
    console.error('Gemini API Assist error:', error);
    return res.status(500).json({
      error: error.message || 'Erro ao processar solicitação com a IA Gemini.',
      result: generateLocalFallbackAiResponse(req.body.action, req.body.text, req.body.prompt, req.body.tone, req.body.language),
      isFallback: true
    });
  }
});

// AI Template Generator endpoint (Create full structured document based on topic)
app.post('/api/ai/generate-template', async (req, res) => {
  try {
    const { topic, docType, tone } = req.body;

    if (!topic) {
      return res.status(400).json({ error: 'O tema ou objetivo do documento é obrigatório.' });
    }

    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        title: `${docType || 'Documento'}: ${topic}`,
        content: `# ${docType || 'DOCUMENTO'}: ${topic.toUpperCase()}\n\n## 1. Introdução e Contexto\nEste documento detalha o planejamento e execução de ${topic} com foco em excelência e resultados.\n\n## 2. Objetivos Principais\n- Estabelecer diretrizes claras para ${topic}.\n- Otimizar recursos e cronogramas de entrega.\n- Assegurar conformidade e alinhamento da equipe.\n\n## 3. Estrutura e Próximos Passos\n1. Levantamento inicial e diagnóstico.\n2. Implementação das ações prioritárias.\n3. Monitoramento e métricas de sucesso.\n`,
        isFallback: true
      });
    }

    const prompt = `Crie um documento completo, altamente profissional, formatado em Markdown com títulos (H1, H2, H3), tabelas quando aplicável, listas e seções detalhadas para um "${docType || 'Documento Geral'}" sobre o seguinte tema: "${topic}".
Tom desejado: ${tone || 'Profissional e Corporativo'}.
Retorne um documento pronto para ser importado no Google Docs.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: 'Você é um especialista sênior em redação executiva e criação de documentos corporativos e técnicos no Google Docs.',
        temperature: 0.7
      }
    });

    const content = response.text || '';
    const titleMatch = content.match(/^#\s+(.+)$/m);
    const title = titleMatch ? titleMatch[1].replace(/[*_~`]/g, '').trim() : `${docType || 'Documento'} - ${topic}`;

    return res.json({
      title,
      content,
      isFallback: false
    });
  } catch (error: any) {
    console.error('Gemini generate-template error:', error);
    return res.status(500).json({
      error: error.message || 'Erro ao gerar documento com IA.',
      title: `Documento: ${req.body.topic || 'Sem título'}`,
      content: `# ${req.body.topic || 'Documento'}\n\nConteúdo gerado para ${req.body.topic}...`,
      isFallback: true
    });
  }
});

// Document Quality and Metrics Analyzer endpoint
app.post('/api/docs/analyze', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Texto não informado.' });
    }

    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const chars = text.length;
    const paragraphs = text.split(/\n\s*\n/).filter((p: string) => p.trim().length > 0).length;
    const readingTimeMinutes = Math.max(1, Math.ceil(words / 200));

    // Basic readability approximation
    const sentences = text.split(/[.!?]+/).filter((s: string) => s.trim().length > 0).length || 1;
    const avgWordsPerSentence = Math.round((words / sentences) * 10) / 10;
    
    let readability = 'Excelente';
    if (avgWordsPerSentence > 25) readability = 'Complexo (frases longas)';
    else if (avgWordsPerSentence > 18) readability = 'Bom (padrão corporativo)';
    else readability = 'Fácil e Direto';

    return res.json({
      metrics: {
        words,
        characters: chars,
        paragraphs,
        readingTimeMinutes,
        sentences,
        avgWordsPerSentence,
        readabilityScore: readability
      }
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Local fallback AI generator helper
function generateLocalFallbackAiResponse(
  action: string, 
  text?: string, 
  prompt?: string, 
  tone?: string, 
  language?: string
): string {
  const sample = text ? text.slice(0, 300) : '';
  switch (action) {
    case 'grammar':
      return (text || '')
        .replace(/\b(pra|pro|vc|tb|tbm)\b/gi, (match) => {
          const map: Record<string, string> = { pra: 'para a', pro: 'para o', vc: 'você', tb: 'também', tbm: 'também' };
          return map[match.toLowerCase()] || match;
        })
        .trim();
    case 'summarize':
      return `### 📌 Resumo Executivo:\n\n- **Tema Central:** Documento focado em diretrizes e execução prática.\n- **Extensão:** ${text?.length || 0} caracteres analisados.\n- **Conclusão Principal:** O documento apresenta estrutura consistente e objetivos bem delineados para os leitores.`;
    case 'expand':
      return `${text}\n\nAlém disso, é fundamental ressaltar a importância de estabelecer métricas de acompanhamento contínuo, garantindo que todas as etapas planejadas sejam executadas com alto rigor técnico e alinhamento entre as partes envolvidas.`;
    case 'rewrite':
      return `Com o intuito de otimizar a clareza e impacto da mensagem:\n\n${text}\n\n*(Texto refinado com foco em concisão e precisão comunicativa)*`;
    case 'tone':
      return `[Versão em tom ${tone || 'formal'}]:\n${text}`;
    case 'translate':
      return `[Translation into ${language || 'English'}]:\n${text}`;
    case 'action-items':
      return `### ✅ Lista de Ações Identificadas:\n\n1. [ ] Revisar as diretrizes do documento com a equipe.\n2. [ ] Validar as datas e prazos de entrega.\n3. [ ] Sincronizar as alterações com o Google Docs.`;
    default:
      return `Com base na solicitação "${prompt || 'ajuste de texto'}":\n\nO documento atual possui ${text?.length || 0} caracteres e está devidamente estruturado para o fluxo de trabalho no Google Docs.`;
  }
}

// ---------------- VITE & STATIC SERVING ----------------

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DocuCraft Server rodando com sucesso em http://0.0.0.0:${PORT}`);
  });
}

startServer();
