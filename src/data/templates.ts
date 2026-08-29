import { TemplateItem } from '../types';

export const DOCUMENT_TEMPLATES: TemplateItem[] = [
  {
    id: 'relatorio-executivo',
    title: 'Relatório Executivo Mensal',
    category: 'business',
    description: 'Resumo estruturado de metas, indicadores-chave (KPIs), realizações e próximos passos.',
    icon: 'BarChart3',
    badge: 'Popular',
    initialContent: `# RELATÓRIO EXECUTIVO - RESULTADOS MENSAIS

## 1. Sumário Executivo
Este relatório apresenta a consolidação dos principais marcos operacionais, métricas de desempenho e avanços estratégicos do último período.

### Destaques do Mês:
- **Crescimento de Receita:** Aumento de 18% em relação ao trimestre anterior.
- **Eficiência Operacional:** Redução no tempo de ciclo de entrega em 24%.
- **Satisfação dos Usuários:** Índice NPS atingiu 87 pontos.

---

## 2. Indicadores Principais (KPIs)
- **CAC (Custo de Aquisição):** R$ 145,00
- **LTV (Lifetime Value):** R$ 2.300,00
- **Taxa de Retenção:** 94.2%
- **Disponibilidade da Infraestrutura (Uptime):** 99.98%

---

## 3. Principais Conquistas & Entregas
1. Lançamento da nova API v2 com suporte a integração em lote.
2. Expansão da base de parceiros estratégicos no setor de tecnologia.
3. Migração da infraestrutura para ambiente escalável na nuvem.

---

## 4. Desafios & Mitigações
- **Gargalo Identificado:** Sobrecarga no suporte técnico no período de pico.
- **Ação Corretiva:** Implementação de triagem automática e expansão do FAQ interativo.

---

## 5. Próximos Passos (Roadmap)
- Concluir testes de carga da versão mobile.
- Iniciar a rodada de validação de usuários para novas funcionalidades de IA.
- Apresentar o planejamento orçamentário do próximo trimestre à diretoria.
`
  },
  {
    id: 'proposta-comercial',
    title: 'Proposta Comercial de Serviços',
    category: 'business',
    description: 'Proposta completa com escopo de trabalho, metodologia, cronograma e investimento.',
    icon: 'Briefcase',
    badge: 'Comercial',
    initialContent: `# PROPOSTA COMERCIAL DE PRESTAÇÃO DE SERVIÇOS

**Cliente:** [Nome da Empresa / Cliente]  
**Data:** [Data Atual]  
**Validade da Proposta:** 15 dias  
**Responsável Técnico:** [Seu Nome ou Nome da Consultoria]  

---

## 1. Contexto & Objetivos
A presente proposta tem por finalidade fornecer uma solução completa e personalizada para atender às necessidades estratégicas da **[Nome da Empresa]**, modernizando seus processos digitais e aumentando a eficiência operacional.

---

## 2. Escopo dos Serviços
- **Fase 1: Diagnóstico e Arquitetura**
  - Mapeamento detalhado dos fluxos de trabalho atuais.
  - Definição da arquitetura técnica e integração com Google Workspace.
- **Fase 2: Desenvolvimento e Integração**
  - Implementação de backend seguro com APIs em nuvem.
  - Criação de interface moderna, intuitiva e responsiva.
- **Fase 3: Treinamento e Homologação**
  - Capacitação das equipes de operação e gestão.
  - Monitoramento assistido durante o período de lançamento.

---

## 3. Cronograma Estimado
| Etapa | Duração Prevista | Entregáveis |
|---|---|---|
| Diagnóstico | Semanas 1 a 2 | Documento de Requisitos |
| Desenvolvimento | Semanas 3 a 6 | Sistema em ambiente de homologação |
| Testes e Ajustes | Semana 7 | Validação com usuários |
| Go-Live & Suporte | Semana 8 | Sistema em produção |

---

## 4. Investimento e Condições de Pagamento
- **Valor Total do Projeto:** R$ 28.500,00
- **Condições:**
  - 30% no aceite da proposta (sinal).
  - 40% na entrega da versão de homologação.
  - 30% na conclusão e entrada em produção.

---

## 5. Termo de Aceite
De acordo com os termos e valores especificados acima:

________________________________________  
**[Nome do Representante Legal]**  
*Diretoria / Gestão de Contratações*
`
  },
  {
    id: 'ata-reuniao',
    title: 'Ata de Reunião & Decisões',
    category: 'business',
    description: 'Registro de pautas discutidas, decisões tomadas, participantes e plano de ação.',
    icon: 'FileSpreadsheet',
    initialContent: `# ATA DE REUNIÃO DE ALINHAMENTO ESTRATÉGICO

**Data:** [Data de Hoje] | **Horário:** 10:00 - 11:30 (BRT)  
**Local / Link:** Google Meet  
**Pauta:** Alinhamento do Projeto Backend & Frontend  
**Redator(a):** [Nome do Responsável]  

---

## 1. Participantes Presentes
- [Nome 1] - Líder de Engenharia
- [Nome 2] - Arquiteto de Software
- [Nome 3] - Designer de Produto
- [Nome 4] - Gerente de Projetos

---

## 2. Pautas Discutidas
1. **Status da Arquitetura Full-Stack:** Validação da estrutura Express + React + Google Docs API.
2. **Segurança de Autenticação:** Aplicação do padrão OAuth seguro no cliente com proxy no servidor.
3. **Experiência do Usuário:** Integração do assistente de IA Gemini para geração rápida de relatórios.

---

## 3. Decisões Aprovadas
- Aprovado por unanimidade o fluxo de criação e sincronização direta no Google Drive.
- Definido o padrão de confirmação explícita para quaisquer operações de exclusão ou sobrescrita.
- Estabelecido que o backend processará as chamadas de IA mantendo chaves de API restritas ao servidor.

---

## 4. Plano de Ação (Tarefas & Prazos)
- [ ] **[Responsável A]**: Finalizar configuração das rotas de proxy no Express até 30/08.
- [ ] **[Responsável B]**: Configurar tela de listagem de documentos com filtros por data até 01/09.
- [ ] **[Responsável C]**: Elaborar suite de testes de integração com Google Docs API até 03/09.
`
  },
  {
    id: 'projeto-tecnico',
    title: 'Especificação de Arquitetura Técnica',
    category: 'tech',
    description: 'Documento técnico de arquitetura com diagramação de camadas, APIs e segurança.',
    icon: 'Cpu',
    badge: 'Tech',
    initialContent: `# ESPECIFICAÇÃO TÉCNICA DE ARQUITETURA DO SISTEMA

**Versão do Documento:** 1.0  
**Autor:** Equipe de Engenharia  
**Status:** Aprovado para Desenvolvimento  

---

## 1. Visão Geral do Sistema
O sistema consiste em uma plataforma full-stack moderna projetada para gerenciamento e edição colaborativa de documentos integrados nativamente ao **Google Docs** e **Google Drive**, acelerado por inteligência artificial através da API **Google Gemini**.

---

## 2. Diagrama de Camadas

\`\`\`
+-------------------------------------------------------------+
|              CLIENTE FRONTEND (React 19 + Vite)              |
|   - Editor de Texto Rico & Interface Visual Responsiva     |
|   - Google Identity Services (OAuth Token no Navegador)     |
|   - Painel Interativo de Inteligência Artificial            |
+-------------------------------------------------------------+
                              | (HTTPS / REST API)
                              v
+-------------------------------------------------------------+
|              BACKEND PROXY (Node.js + Express)              |
|   - Rotas de Validação de Token & Proxy de Documentos       |
|   - Integração Segura com Gemini AI SDK (@google/genai)     |
|   - Servidor Estático de Produção & Middleware Vite         |
+-------------------------------------------------------------+
          |                                       |
          v                                       v
+-----------------------+              +----------------------+
|  Google Docs & Drive  |              |   Google Gemini API  |
|         APIs          |              |  (IA Generativa)     |
+-----------------------+              +----------------------+
\`\`\`

---

## 3. Endpoints Principais da API
- \`GET  /api/health\`: Verificação de integridade do servidor.
- \`POST /api/ai/assist\`: Processamento de redação, expansão e formatação com Gemini AI.
- \`POST /api/ai/generate-template\`: Criação de documentos inteligentes a partir de prompts.
- \`GET  /api/docs/list\`: Listagem de documentos sincronizados no Drive.
- \`POST /api/docs/create\`: Criação de novos documentos com formatação inicial.

---

## 4. Requisitos de Segurança & Boas Práticas
- **Zero Vazamento de Credenciais:** As chaves de API de IA permanecem estritamente no ambiente do servidor.
- **Autenticação Segura:** Tokens OAuth são mantidos em memória no cliente e validados por requisição.
- **Auditoria de Operações:** Toda exclusão exige confirmação explícita na interface do usuário.
`
  },
  {
    id: 'briefing-criativo',
    title: 'Briefing de Projeto Criativo',
    category: 'creative',
    description: 'Guia de alinhamento visual, público-alvo, personas, tom de voz e entregáveis de design.',
    icon: 'Sparkles',
    initialContent: `# BRIEFING CRIATIVO & DIRETRIZES DE MARCA

**Projeto:** Redesign de Identidade Visual e Interface  
**Cliente:** [Nome da Marca]  
**Data de Início:** [Data Atual]  

---

## 1. Visão & Propósito da Marca
Qual é o propósito fundamental deste projeto?  
*Criar uma experiência memorável, simples e elegante que transmita confiança e inovação tecnológica.*

---

## 2. Público-Alvo & Persona
- **Faixa Etária:** 25 a 45 anos
- **Perfil:** Profissionais, gestores, criadores de conteúdo e pesquisadores que buscam produtividade sem atrito.
- **Principais Dores:** Ferramentas complexas, falta de integração na nuvem e perda de tempo com formatações manuais.

---

## 3. Tom de Voz & Personalidade
- [x] Profissional & Seguro
- [x] Claro & Conciso
- [x] Acolhedor & Inspirador
- [ ] Excessivamente informal

---

## 4. Entregáveis Esperados
1. Paleta cromática oficial e guia de contraste WCAG AA.
2. Tipografia primária (Sans-serif display) e secundária (Mono/Body).
3. Biblioteca de componentes de interface em alta fidelidade.
4. Protótipo navegável com microinterações fluidas.
`
  },
  {
    id: 'artigo-academico',
    title: 'Estrutura de Artigo Acadêmico / Pesquisa',
    category: 'academic',
    description: 'Formato acadêmico com introdução, metodologia, resultados, discussão e referências.',
    icon: 'GraduationCap',
    initialContent: `# TÍTULO DO ARTIGO ACADÊMICO: UMA ABORDAGEM METODOLÓGICA

**Autor(a):** [Nome do Pesquisador]  
**Instituição:** [Universidade / Centro de Pesquisas]  
**E-mail:** [contato@instituicao.edu.br]  

---

## Resumo (Abstract)
Este artigo investiga a aplicação de arquiteturas modernas em nuvem e inteligência artificial generativa na otimização de fluxos de produção documental. Através de uma metodologia experimental e comparativa, avaliou-se o ganho de eficiência em equipes multidisciplinares. Os resultados demonstram um aumento significativo de produtividade e consistência textual.

**Palavras-chave:** Engenharia de Software; Google Docs; Inteligência Artificial; Produtividade Digital.

---

## 1. Introdução
A produção de documentos estruturados desempenha papel central na comunicação científica e corporativa...

---

## 2. Metodologia
A pesquisa adotou uma abordagem mista (quantitativa e qualitativa), contemplando:
- Amostragem com 50 profissionais em ambiente controlado.
- Comparação de tempo de execução com e sem assistência de IA.
- Análise de precisão lexical e coerência semântica.

---

## 3. Resultados e Discussão
Os dados obtidos indicam uma redução de 42% no tempo gasto na fase inicial de rascunho e estruturação de seções.

---

## 4. Considerações Finais
A integração contínua entre ferramentas colaborativas em nuvem e modelos de linguagem estabelece novos padrões para a redação técnica e acadêmica.

---

## Referências Bibliográficas
1. SILVA, A. B. *Arquiteturas em Nuvem e Produtividade*. São Paulo: Editora Técnica, 2024.
2. SANTOS, M. R. *Inteligência Artificial e Processamento de Linguagem Natural*. Rio de Janeiro: Acadêmica, 2025.
`
  }
];
