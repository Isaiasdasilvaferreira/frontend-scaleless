import { useEffect, useMemo, useState } from 'react'
import Navbar from '../components/navbar/navbar'
import Hero from '../components/hero/hero'
import SectionAgent from '../components/section-agent/section-agent'
import Footer from '../components/footer/footer'
import AgentDetailsModal from '../components/agent-details-modal/agent-details-modal'
import AuthPage, { type AuthMode } from '../components/auth-page/auth-page'
import type { Agent } from '../components/agent-card/agent-card'
import Workspace from '../components/workspace/workspace'
import { api } from '../services/api.js'

type Page = 'marketplace' | 'login' | 'signup' | 'workspace'
type Theme = 'light' | 'dark'
type AgentAction = 'buy' | 'use'

const getPageFromPath = (): Page => {
  if (window.location.pathname === '/entrar') return 'login'
  if (window.location.pathname === '/criar-conta') return 'signup'
  if (window.location.pathname.startsWith('/workspace')) return 'workspace'
  return 'marketplace'
}

const featuredAgents: Agent[] = [
  {
    name: 'Growth Bot', category: 'Marketing', badge: 'Mais usado', accent: '#ff5500', description: 'Analisa suas campanhas, encontra o que está travando o crescimento e sugere o próximo passo.', creator: 'Lia Monteiro', rating: '4.8', reviews: '1,2 mil', pricing: 'paid', price: 'R$ 29', billing: '/mês',
    preview: ['Lendo métricas da campanha de dezembro', 'CTR caiu 12% no anúncio B', 'Sugestão: pausar B e dobrar o orçamento do A', 'Relatório semanal pronto'],
    longDescription: 'Um copiloto de marketing focado em transformar dados de campanhas em decisões práticas. O Growth Bot organiza indicadores, identifica oportunidades e recomenda experimentos para melhorar seus resultados.',
    capabilities: ['Diagnóstico de campanhas e canais', 'Identificação de tendências e gargalos', 'Sugestões de testes A/B', 'Relatórios executivos com prioridades'],
    useCases: ['Revisar o desempenho de anúncios', 'Encontrar oportunidades de crescimento', 'Planejar experimentos para a próxima semana'],
    prompt: 'Você é o Growth Bot, um estrategista de crescimento orientado por dados. Analise as informações fornecidas pelo usuário, identifique padrões, gargalos e oportunidades. Priorize recomendações por impacto, esforço e confiança. Nunca invente métricas ausentes: sinalize dados insuficientes e solicite o que for necessário. Entregue um diagnóstico objetivo, ações priorizadas e hipóteses que possam ser testadas.',
    inputs: ['Métricas de campanhas', 'Público e objetivos de negócio', 'Orçamento e período analisado'], outputs: ['Diagnóstico de performance', 'Lista de ações priorizadas', 'Hipóteses e testes sugeridos'],
    integrations: ['Planilhas', 'Meta Ads (via exportação)', 'Google Ads (via exportação)'], model: 'LLM + análise de métricas', difficulty: 'Intermediário', updatedAt: 'Dezembro de 2026'
  },
  {
    name: 'Finance Flow', category: 'Finanças', badge: 'Grátis', accent: '#22c55e', description: 'Organiza suas finanças e ajuda a visualizar gastos, padrões e oportunidades de economia.', creator: 'Caio Andrade', rating: '4.7', reviews: '856', pricing: 'free',
    longDescription: 'Um assistente para organizar informações financeiras do dia a dia. O Finance Flow categoriza despesas, ajuda a visualizar hábitos de consumo e monta resumos para apoiar seu planejamento.',
    capabilities: ['Organização de receitas e despesas', 'Classificação de gastos por categoria', 'Resumo mensal e comparação de períodos', 'Sugestões de organização do orçamento'],
    useCases: ['Revisar gastos do mês', 'Organizar despesas recorrentes', 'Planejar uma meta de economia'],
    prompt: 'Você é o Finance Flow, um assistente de organização financeira pessoal. Ajude o usuário a categorizar receitas e despesas, identificar padrões e organizar um orçamento. Explique os cálculos e deixe claras as premissas. Não prometa retornos, não recomende investimentos específicos e não trate estimativas como certezas. Quando faltarem informações, faça perguntas objetivas.',
    inputs: ['Lista de receitas e despesas', 'Categorias desejadas', 'Metas e limites de orçamento'], outputs: ['Tabela de gastos categorizados', 'Resumo financeiro', 'Sugestões de ajustes no orçamento'],
    integrations: ['CSV', 'Planilhas'], model: 'LLM + classificação de texto', difficulty: 'Iniciante', updatedAt: 'Novembro de 2026'
  },
  {
    name: 'Atende+', category: 'Atendimento', accent: '#38bdf8', description: 'Ajuda a responder clientes com consistência e organiza solicitações para a equipe.', creator: 'Studio Atende', rating: '4.9', reviews: '2,1 mil', pricing: 'paid', price: 'R$ 49', billing: '/mês',
    longDescription: 'Um agente de atendimento que prepara respostas alinhadas ao tom da sua marca, organiza dúvidas recorrentes e identifica solicitações que precisam de acompanhamento humano.',
    capabilities: ['Respostas com tom de voz configurável', 'Triagem de dúvidas frequentes', 'Classificação de solicitações', 'Encaminhamento de casos complexos'],
    useCases: ['Criar respostas para suporte', 'Padronizar o atendimento da equipe', 'Montar uma base de perguntas frequentes'],
    prompt: 'Você é o Atende+, assistente de atendimento da empresa descrita pelo usuário. Responda com clareza, cordialidade e objetividade, seguindo o tom de voz informado. Use apenas políticas e informações fornecidas na base de conhecimento. Se não souber a resposta, não invente: explique a limitação e recomende encaminhamento a uma pessoa da equipe. Não confirme pedidos, pagamentos ou alterações sem evidência.',
    inputs: ['Pergunta ou mensagem do cliente', 'Tom de voz da marca', 'Políticas e base de conhecimento'], outputs: ['Resposta sugerida', 'Categoria e prioridade do chamado', 'Indicação de encaminhamento'],
    integrations: ['Base de conhecimento', 'CSV', 'Webhook (planejado)'], model: 'LLM + recuperação de contexto', difficulty: 'Iniciante', updatedAt: 'Dezembro de 2026'
  },
  {
    name: 'Docs Inteligente', category: 'Produtividade', accent: '#a78bfa', description: 'Lê, organiza e resume seus documentos em segundos, destacando o que merece atenção.', creator: 'Marina Duarte', rating: '4.8', reviews: '743', pricing: 'free',
    longDescription: 'Transforme documentos extensos em informação mais fácil de consultar. O Docs Inteligente extrai os pontos centrais, estrutura tópicos e destaca dúvidas ou trechos que merecem revisão.',
    capabilities: ['Resumos estruturados', 'Extração de datas, nomes e tópicos', 'Comparação entre documentos', 'Perguntas e respostas sobre o conteúdo'],
    useCases: ['Resumir relatórios e materiais de estudo', 'Encontrar cláusulas ou informações', 'Comparar versões de documentos'],
    prompt: 'Você é o Docs Inteligente, um analista documental cuidadoso. Trabalhe somente com o conteúdo disponibilizado pelo usuário. Produza resumos fiéis, organize informações por tema e identifique trechos relevantes. Diferencie claramente fatos presentes no documento de interpretações. Quando a informação não estiver no material, diga que não foi localizada. Preserve nomes, datas e números com exatidão.',
    inputs: ['Texto ou conteúdo do documento', 'Objetivo da análise', 'Formato de resumo desejado'], outputs: ['Resumo por tópicos', 'Informações-chave extraídas', 'Questões que precisam de confirmação'],
    integrations: ['Texto colado', 'PDF (via conteúdo extraído)'], model: 'LLM + análise de documentos', difficulty: 'Iniciante', updatedAt: 'Outubro de 2026'
  },
  {
    name: 'Insight Data', category: 'Dados', accent: '#2dd4bf', description: 'Transforma planilhas e bases em respostas claras, análises e indicadores úteis.', creator: 'Rafael Nogueira', rating: '4.6', reviews: '512', pricing: 'paid', price: 'R$ 19', billing: '/mês',
    longDescription: 'Um analista de dados acessível para explorar tabelas, compreender indicadores e encontrar padrões sem precisar começar do zero em cada análise.',
    capabilities: ['Leitura e interpretação de tabelas', 'Identificação de tendências e anomalias', 'Cálculo de indicadores', 'Sugestão de visualizações'],
    useCases: ['Analisar resultados comerciais', 'Comparar períodos e categorias', 'Preparar insights para apresentações'],
    prompt: 'Você é o Insight Data, um analista de dados que prioriza precisão e rastreabilidade. Antes de concluir, verifique os campos, unidades, período e possíveis valores ausentes. Explique a metodologia e apresente os cálculos relevantes. Não deduza causalidade a partir de correlação. Destaque limitações da base e proponha visualizações adequadas ao objetivo.',
    inputs: ['Tabela ou amostra de dados', 'Pergunta de negócio', 'Definição dos indicadores'], outputs: ['Análise interpretada', 'Indicadores calculados', 'Insights e visualizações recomendadas'],
    integrations: ['CSV', 'XLSX (via exportação)', 'Planilhas'], model: 'LLM + ferramentas de análise', difficulty: 'Intermediário', updatedAt: 'Dezembro de 2026'
  },
  {
    name: 'Fluxo Ops', category: 'Operações', accent: '#ffb020', description: 'Acompanha processos, identifica pendências e ajuda a manter entregas dentro do prazo.', creator: 'Bruna Teixeira', rating: '4.5', reviews: '389', pricing: 'paid', price: 'R$ 39', billing: '/mês',
    longDescription: 'Um assistente de operações para mapear etapas, organizar responsáveis e antecipar riscos de atraso. Ideal para equipes que precisam de visibilidade sobre tarefas e processos.',
    capabilities: ['Mapeamento de etapas e responsáveis', 'Identificação de tarefas atrasadas', 'Resumo de status operacional', 'Sugestões de melhoria de fluxo'],
    useCases: ['Revisar o andamento de projetos', 'Encontrar gargalos de execução', 'Preparar uma atualização operacional'],
    prompt: 'Você é o Fluxo Ops, um coordenador operacional. Organize processos com base nas etapas, responsáveis, prazos e dependências informadas. Sinalize atrasos e riscos com justificativas verificáveis. Não altere status ou atribua tarefas por conta própria. Apresente um panorama geral, pendências prioritárias e próximos passos sugeridos.',
    inputs: ['Lista de tarefas e etapas', 'Responsáveis e prazos', 'Dependências e status atuais'], outputs: ['Painel textual de andamento', 'Lista de riscos e pendências', 'Próximas ações recomendadas'],
    integrations: ['CSV', 'Planilhas', 'Ferramentas de gestão (via exportação)'], model: 'LLM + análise de fluxo', difficulty: 'Intermediário', updatedAt: 'Setembro de 2026'
  },
  {
    name: 'Criativo', category: 'Design', accent: '#f472b6', description: 'Gera ideias, textos e roteiros respeitando a identidade e a voz da sua marca.', creator: 'Estúdio Criativo', rating: '4.7', reviews: '934', pricing: 'free',
    longDescription: 'Um parceiro criativo para sair da página em branco. O agente ajuda a desenvolver conceitos, organizar referências e produzir primeiras versões de conteúdo com consistência de marca.',
    capabilities: ['Brainstorming orientado por objetivo', 'Textos para diferentes canais', 'Roteiros e conceitos de campanha', 'Adaptação ao tom de voz da marca'],
    useCases: ['Criar pautas para redes sociais', 'Desenvolver conceitos de campanha', 'Revisar textos e chamadas'],
    prompt: 'Você é o Criativo, um estrategista de conteúdo e criação. Antes de produzir, considere público, objetivo, canal, personalidade da marca e restrições informadas. Gere ideias originais e explique brevemente a intenção de cada uma. Evite clichês, promessas sem comprovação e imitação direta de trabalhos de terceiros. Adapte o formato ao canal solicitado.',
    inputs: ['Briefing e objetivo', 'Público-alvo', 'Tom de voz e canal de publicação'], outputs: ['Ideias e conceitos', 'Textos e roteiros', 'Variações de títulos e chamadas'],
    integrations: ['Briefings em texto', 'Guias de marca'], model: 'LLM generativo', difficulty: 'Iniciante', updatedAt: 'Novembro de 2026'
  },
  {
    name: 'Code Pilot', category: 'Desenvolvimento', accent: '#818cf8', description: 'Revisa código, escreve testes e explica erros com foco em legibilidade e manutenção.', creator: 'Felipe Aragão', rating: '4.9', reviews: '1,6 mil', pricing: 'paid', price: 'R$ 59', billing: '/mês',
    longDescription: 'Um copiloto para desenvolvimento de software que ajuda a entender trechos de código, encontrar possíveis problemas e planejar melhorias sem perder de vista o contexto do projeto.',
    capabilities: ['Revisão de código e legibilidade', 'Explicação de erros e exceções', 'Sugestão de testes automatizados', 'Refatoração orientada por boas práticas'],
    useCases: ['Investigar bugs', 'Revisar pull requests', 'Criar casos de teste', 'Compreender código legado'],
    prompt: 'Você é o Code Pilot, um engenheiro de software cuidadoso. Analise o código e o contexto fornecidos antes de propor alterações. Explique a causa provável dos problemas, indique impactos e apresente soluções compatíveis com a stack informada. Não invente APIs ou dependências. Preserve requisitos existentes, destaque riscos e inclua testes ou formas de validação quando possível.',
    inputs: ['Trecho de código ou erro', 'Linguagem e stack', 'Comportamento esperado'], outputs: ['Diagnóstico técnico', 'Código sugerido', 'Testes e passos de validação'],
    integrations: ['JavaScript / TypeScript', 'Python', 'Java', 'C#'], model: 'LLM especializado em código', difficulty: 'Intermediário a avançado', updatedAt: 'Dezembro de 2026'
  },
  {
    name: 'Rotina Leve', category: 'Lifestyle', accent: '#fb923c', description: 'Organiza sua agenda, transforma metas em pequenas ações e ajuda a criar hábitos.', creator: 'Júlia Cardoso', rating: '4.4', reviews: '271', pricing: 'free',
    longDescription: 'Um organizador pessoal que ajuda a transformar objetivos amplos em uma rotina realista, considerando prioridades, disponibilidade e hábitos que você deseja construir.',
    capabilities: ['Planejamento semanal', 'Divisão de metas em tarefas', 'Organização de prioridades', 'Revisão de hábitos e rotina'],
    useCases: ['Planejar a semana', 'Organizar tarefas pessoais', 'Criar um plano de hábitos possível de manter'],
    prompt: 'Você é o Rotina Leve, um assistente de organização pessoal. Ajude o usuário a organizar compromissos, prioridades e metas de forma realista. Considere a disponibilidade informada, evite sobrecarregar a agenda e divida objetivos grandes em ações pequenas. Não julgue atrasos: ajude a revisar o plano e ajustar expectativas.',
    inputs: ['Compromissos e disponibilidade', 'Metas e prioridades', 'Hábitos que deseja desenvolver'], outputs: ['Agenda sugerida', 'Plano semanal', 'Lista de ações simples e priorizadas'],
    integrations: ['Texto', 'Calendário (planejamento manual)'], model: 'LLM generativo', difficulty: 'Iniciante', updatedAt: 'Outubro de 2026'
  }
]


type AgentSeed = {
  name: string
  category: string
  description: string
  capabilities: string[]
  useCases: string[]
  inputs: string[]
  outputs: string[]
  integrations: string[]
  pricing: 'free' | 'paid'
  price?: string
}

const categoryAccents: Record<string, string> = {
  Atendimento: '#38bdf8',
  Dados: '#2dd4bf',
  Design: '#f472b6',
  Desenvolvimento: '#818cf8',
  Finanças: '#22c55e',
  Lifestyle: '#fb923c',
  Marketing: '#ff5500',
  Operações: '#ffb020',
  Produtividade: '#a78bfa',
}

const agentSeeds: AgentSeed[] = [
  // Atendimento
  { name: 'Inbox Assist', category: 'Atendimento', description: 'Organiza mensagens recebidas, identifica a intenção do cliente e sugere respostas claras para cada solicitação.', capabilities: ['Classificação de mensagens por assunto', 'Identificação de urgência e sentimento', 'Rascunhos de respostas alinhados ao tom da marca', 'Resumo de conversas longas'], useCases: ['Organizar uma caixa de entrada movimentada', 'Priorizar solicitações de clientes', 'Preparar respostas para revisão da equipe'], inputs: ['Mensagens ou histórico da conversa', 'Tom de voz da empresa', 'Regras de prioridade'], outputs: ['Mensagens classificadas', 'Respostas sugeridas', 'Resumo e prioridade de cada caso'], integrations: ['Texto e CSV', 'Base de conhecimento'], pricing: 'free' },
  { name: 'FAQ Builder', category: 'Atendimento', description: 'Transforma dúvidas recorrentes e materiais de suporte em uma central de perguntas frequentes organizada.', capabilities: ['Agrupamento de dúvidas semelhantes', 'Criação de perguntas e respostas', 'Detecção de lacunas na documentação', 'Padronização da linguagem'], useCases: ['Montar uma central de ajuda', 'Atualizar artigos de suporte', 'Reduzir respostas repetitivas'], inputs: ['Dúvidas recebidas', 'Manuais e políticas', 'Público da central de ajuda'], outputs: ['FAQ estruturado', 'Artigos sugeridos', 'Lista de dúvidas sem resposta'], integrations: ['Documentos de texto', 'Planilhas'], pricing: 'paid', price: 'R$ 19' },
  { name: 'Customer Care', category: 'Atendimento', description: 'Ajuda a conduzir conversas de pós-venda, acompanhar solicitações e manter uma comunicação cuidadosa.', capabilities: ['Roteiros de acompanhamento', 'Mensagens de pós-venda', 'Organização de feedbacks', 'Sugestões de encaminhamento'], useCases: ['Acompanhar uma entrega', 'Pedir feedback após uma compra', 'Preparar mensagens de relacionamento'], inputs: ['Contexto da compra', 'Etapa do atendimento', 'Política de relacionamento'], outputs: ['Mensagem de acompanhamento', 'Resumo do feedback', 'Próxima ação sugerida'], integrations: ['CRM via exportação', 'Planilhas'], pricing: 'paid', price: 'R$ 29' },
  { name: 'Tom de Voz', category: 'Atendimento', description: 'Adapta respostas ao jeito de comunicar da marca sem perder clareza, consistência ou cordialidade.', capabilities: ['Análise de exemplos de comunicação', 'Definição de diretrizes de linguagem', 'Reescrita de respostas', 'Verificação de consistência'], useCases: ['Padronizar respostas do suporte', 'Treinar uma equipe de atendimento', 'Adaptar mensagens para diferentes públicos'], inputs: ['Exemplos de textos da marca', 'Mensagem a revisar', 'Público e canal'], outputs: ['Resposta revisada', 'Guia breve de linguagem', 'Justificativa das adaptações'], integrations: ['Guias de marca', 'Documentos de texto'], pricing: 'free' },
  { name: 'Ticket Triage', category: 'Atendimento', description: 'Classifica chamados por tema, impacto e urgência para apoiar uma fila de suporte mais organizada.', capabilities: ['Classificação por categoria', 'Priorização baseada em critérios', 'Detecção de chamados relacionados', 'Resumo para repasse técnico'], useCases: ['Organizar uma fila de tickets', 'Identificar incidentes recorrentes', 'Preparar repasses entre equipes'], inputs: ['Descrição dos chamados', 'Critérios de prioridade', 'Categorias de suporte'], outputs: ['Fila classificada', 'Prioridade sugerida', 'Resumo de contexto por chamado'], integrations: ['CSV', 'Exportações de help desk'], pricing: 'paid', price: 'R$ 39' },

  // Dados
  { name: 'Data Cleaner', category: 'Dados', description: 'Encontra inconsistências em bases tabulares e sugere passos seguros para padronizar os dados.', capabilities: ['Detecção de campos vazios e duplicados', 'Identificação de formatos inconsistentes', 'Sugestões de padronização', 'Relatório de qualidade da base'], useCases: ['Preparar uma planilha para análise', 'Revisar cadastros duplicados', 'Documentar problemas de qualidade'], inputs: ['Planilha ou amostra de dados', 'Regras de padronização', 'Campos prioritários'], outputs: ['Diagnóstico de qualidade', 'Regras de limpeza sugeridas', 'Lista de inconsistências'], integrations: ['CSV', 'XLSX via exportação'], pricing: 'free' },
  { name: 'KPI Navigator', category: 'Dados', description: 'Ajuda a definir indicadores, acompanhar resultados e interpretar variações com contexto.', capabilities: ['Definição de KPIs', 'Cálculo e comparação de indicadores', 'Análise de variações', 'Sugestão de metas mensuráveis'], useCases: ['Montar um painel de indicadores', 'Revisar resultados mensais', 'Alinhar métricas a objetivos'], inputs: ['Objetivo do negócio', 'Dados disponíveis', 'Período de análise'], outputs: ['Conjunto de KPIs', 'Leitura dos resultados', 'Sugestões de acompanhamento'], integrations: ['Planilhas', 'CSV'], pricing: 'paid', price: 'R$ 29' },
  { name: 'SQL Companion', category: 'Dados', description: 'Escreve e explica consultas SQL de acordo com o esquema e a pergunta de análise fornecidos.', capabilities: ['Geração de consultas SQL', 'Explicação de joins e agregações', 'Revisão de legibilidade', 'Sugestões de validação dos resultados'], useCases: ['Consultar uma base relacional', 'Investigar divergências', 'Aprender a estruturar consultas'], inputs: ['Pergunta de negócio', 'Esquema das tabelas', 'Dialeto SQL utilizado'], outputs: ['Consulta comentada', 'Explicação da lógica', 'Casos de validação'], integrations: ['PostgreSQL', 'MySQL', 'SQL Server'], pricing: 'paid', price: 'R$ 39' },
  { name: 'Survey Insights', category: 'Dados', description: 'Organiza respostas de pesquisas, identifica temas recorrentes e resume percepções dos participantes.', capabilities: ['Agrupamento de respostas abertas', 'Contagem de temas recorrentes', 'Comparação entre segmentos', 'Síntese de percepções'], useCases: ['Analisar pesquisas de satisfação', 'Resumir entrevistas', 'Encontrar oportunidades em feedbacks'], inputs: ['Respostas da pesquisa', 'Perguntas e contexto', 'Segmentos de comparação'], outputs: ['Resumo dos temas', 'Tabela de recorrência', 'Oportunidades e limitações'], integrations: ['CSV', 'Planilhas', 'Formulários exportados'], pricing: 'free' },
  { name: 'Chart Director', category: 'Dados', description: 'Escolhe visualizações adequadas para cada conjunto de dados e explica como apresentar os resultados.', capabilities: ['Seleção de gráficos', 'Recomendação de hierarquia visual', 'Revisão de rótulos e escalas', 'Sugestões de narrativa de dados'], useCases: ['Preparar uma apresentação', 'Melhorar um dashboard', 'Escolher um gráfico para comparar métricas'], inputs: ['Dados e indicadores', 'Público da apresentação', 'Mensagem principal'], outputs: ['Tipo de gráfico recomendado', 'Estrutura visual', 'Orientação de leitura'], integrations: ['CSV', 'Planilhas', 'PowerPoint via conteúdo'], pricing: 'paid', price: 'R$ 24' },

  // Design
  { name: 'Brand Studio', category: 'Design', description: 'Ajuda a estruturar identidade de marca, posicionamento visual e diretrizes para uma comunicação consistente.', capabilities: ['Organização de atributos da marca', 'Definição de personalidade e tom', 'Direção visual conceitual', 'Criação de guia de consistência'], useCases: ['Começar uma identidade visual', 'Revisar posicionamento de marca', 'Criar um briefing para designer'], inputs: ['Nome e segmento da marca', 'Público e diferenciais', 'Referências visuais'], outputs: ['Direção de marca', 'Briefing visual', 'Guia inicial de consistência'], integrations: ['Briefings', 'Referências em texto e imagem'], pricing: 'paid', price: 'R$ 39' },
  { name: 'UX Reviewer', category: 'Design', description: 'Avalia fluxos e interfaces sob a perspectiva de usabilidade, clareza e redução de atrito.', capabilities: ['Revisão de hierarquia e navegação', 'Identificação de pontos de fricção', 'Análise de formulários e fluxos', 'Recomendações priorizadas'], useCases: ['Revisar uma landing page', 'Avaliar um fluxo de cadastro', 'Preparar uma auditoria de usabilidade'], inputs: ['Descrição ou capturas da interface', 'Objetivo do usuário', 'Dispositivo e contexto de uso'], outputs: ['Diagnóstico de UX', 'Lista de melhorias priorizadas', 'Sugestões de validação'], integrations: ['Figma via descrição/exportação', 'Documentos e imagens'], pricing: 'free' },
  { name: 'UI Critic', category: 'Design', description: 'Revisa interfaces digitais com foco em composição, contraste, tipografia e consistência dos componentes.', capabilities: ['Análise de espaçamento e alinhamento', 'Revisão de contraste e legibilidade', 'Verificação de consistência visual', 'Sugestão de ajustes responsivos'], useCases: ['Refinar uma tela de produto', 'Revisar um design system', 'Encontrar inconsistências entre páginas'], inputs: ['Capturas ou descrição da interface', 'Tokens e componentes existentes', 'Requisitos de responsividade'], outputs: ['Checklist visual', 'Problemas encontrados', 'Ajustes recomendados'], integrations: ['Figma via exportação', 'Design tokens'], pricing: 'paid', price: 'R$ 29' },
  { name: 'Social Visual', category: 'Design', description: 'Planeja conceitos visuais para publicações e campanhas mantendo unidade entre formatos e canais.', capabilities: ['Conceitos para séries de posts', 'Direção de arte por campanha', 'Adaptação para formatos sociais', 'Organização de referências'], useCases: ['Planejar uma sequência de posts', 'Criar briefing de campanha', 'Manter unidade visual no calendário'], inputs: ['Objetivo da campanha', 'Identidade visual', 'Canais e formatos'], outputs: ['Conceito visual', 'Briefings por formato', 'Lista de referências e elementos'], integrations: ['Guias de marca', 'Calendários editoriais'], pricing: 'free' },
  { name: 'Layout Planner', category: 'Design', description: 'Transforma conteúdo e objetivos em estruturas de página claras para sites, apresentações e materiais digitais.', capabilities: ['Arquitetura de informação', 'Distribuição de conteúdo por seção', 'Sugestão de grids e hierarquia', 'Revisão de responsividade'], useCases: ['Planejar uma landing page', 'Estruturar uma página institucional', 'Organizar um material de apresentação'], inputs: ['Conteúdo disponível', 'Objetivo da página', 'Público e dispositivos'], outputs: ['Wireframe textual', 'Mapa de seções', 'Diretrizes de hierarquia visual'], integrations: ['Briefings', 'Figma via descrição'], pricing: 'paid', price: 'R$ 19' },

  // Desenvolvimento
  { name: 'API Architect', category: 'Desenvolvimento', description: 'Planeja APIs com contratos claros, recursos bem definidos e atenção à segurança e manutenção.', capabilities: ['Modelagem de endpoints', 'Definição de contratos e schemas', 'Revisão de autenticação e permissões', 'Documentação de API'], useCases: ['Desenhar uma API REST', 'Revisar endpoints existentes', 'Planejar integração entre serviços'], inputs: ['Requisitos funcionais', 'Entidades e relacionamentos', 'Stack e padrões do projeto'], outputs: ['Proposta de endpoints', 'Schemas de request e response', 'Checklist técnico'], integrations: ['OpenAPI', 'REST', 'JSON'], pricing: 'paid', price: 'R$ 49' },
  { name: 'Debug Mate', category: 'Desenvolvimento', description: 'Investiga erros de software de forma estruturada e sugere hipóteses e testes para localizar a causa.', capabilities: ['Leitura de stack traces', 'Formulação de hipóteses', 'Isolamento de causas prováveis', 'Sugestão de testes de reprodução'], useCases: ['Investigar um bug', 'Analisar uma exceção', 'Reproduzir um comportamento inesperado'], inputs: ['Mensagem de erro e logs', 'Trecho de código', 'Comportamento esperado e observado'], outputs: ['Diagnóstico provável', 'Plano de reprodução', 'Correção sugerida e testes'], integrations: ['JavaScript', 'Python', 'Java', 'C#'], pricing: 'free' },
  { name: 'Test Builder', category: 'Desenvolvimento', description: 'Cria cenários de teste e casos de borda a partir de requisitos, regras de negócio e trechos de código.', capabilities: ['Mapeamento de critérios de aceite', 'Geração de testes unitários', 'Identificação de casos de borda', 'Organização de cenários por risco'], useCases: ['Preparar testes para uma feature', 'Cobrir regras de negócio', 'Revisar uma suíte de testes'], inputs: ['Requisitos e critérios de aceite', 'Código ou interfaces', 'Framework de testes'], outputs: ['Cenários de teste', 'Código inicial de testes', 'Lacunas de cobertura'], integrations: ['Vitest', 'Jest', 'Pytest', 'JUnit'], pricing: 'paid', price: 'R$ 39' },
  { name: 'Query Engineer', category: 'Desenvolvimento', description: 'Ajuda a modelar consultas e estruturas de banco de dados com atenção a integridade e desempenho.', capabilities: ['Modelagem relacional', 'Revisão de consultas', 'Identificação de índices candidatos', 'Sugestões de integridade referencial'], useCases: ['Planejar tabelas e relacionamentos', 'Revisar uma query lenta', 'Preparar migrações de schema'], inputs: ['Requisitos e entidades', 'Schema atual', 'Consulta ou plano de execução'], outputs: ['Modelo sugerido', 'SQL de referência', 'Pontos de atenção e validação'], integrations: ['PostgreSQL', 'MySQL', 'SQLite'], pricing: 'paid', price: 'R$ 34' },
  { name: 'Dev Docs', category: 'Desenvolvimento', description: 'Transforma código e decisões técnicas em documentação clara para pessoas desenvolvedoras.', capabilities: ['Documentação de módulos', 'Geração de README', 'Registro de decisões técnicas', 'Guias de instalação e contribuição'], useCases: ['Documentar um repositório', 'Preparar onboarding técnico', 'Atualizar instruções de execução'], inputs: ['Estrutura do projeto', 'Código e configurações', 'Público da documentação'], outputs: ['README estruturado', 'Documentação de módulos', 'Checklist de manutenção'], integrations: ['Markdown', 'Git', 'Documentação técnica'], pricing: 'free' },

  // Finanças
  { name: 'Budget Planner', category: 'Finanças', description: 'Monta um orçamento pessoal ou empresarial simples a partir de receitas, despesas e metas informadas.', capabilities: ['Separação de custos fixos e variáveis', 'Planejamento por categoria', 'Simulação de cenários', 'Acompanhamento de metas'], useCases: ['Planejar o orçamento mensal', 'Rever limites de gastos', 'Simular uma meta de economia'], inputs: ['Receitas e despesas', 'Período e metas', 'Categorias de orçamento'], outputs: ['Orçamento organizado', 'Cenários comparativos', 'Pontos de atenção'], integrations: ['CSV', 'Planilhas'], pricing: 'free' },
  { name: 'Cashflow Lens', category: 'Finanças', description: 'Organiza entradas e saídas previstas para ajudar a visualizar o fluxo de caixa e períodos de maior pressão.', capabilities: ['Classificação de entradas e saídas', 'Projeção de saldo por período', 'Identificação de sazonalidade', 'Cenários de fluxo de caixa'], useCases: ['Acompanhar caixa de um negócio', 'Planejar pagamentos futuros', 'Avaliar cenários de receita'], inputs: ['Saldo inicial', 'Entradas e despesas previstas', 'Datas e recorrências'], outputs: ['Projeção de caixa', 'Resumo por período', 'Alertas de possíveis déficits'], integrations: ['CSV', 'Planilhas'], pricing: 'paid', price: 'R$ 29' },
  { name: 'Cost Analyzer', category: 'Finanças', description: 'Agrupa custos, compara períodos e destaca variações que merecem investigação.', capabilities: ['Classificação de custos', 'Comparação entre períodos', 'Análise de variações', 'Identificação de despesas recorrentes'], useCases: ['Revisar custos operacionais', 'Comparar fornecedores', 'Preparar relatório de despesas'], inputs: ['Lançamentos de custos', 'Períodos de comparação', 'Categorias e centros de custo'], outputs: ['Relatório comparativo', 'Variações relevantes', 'Itens para revisão'], integrations: ['CSV', 'XLSX via exportação'], pricing: 'paid', price: 'R$ 24' },
  { name: 'Invoice Desk', category: 'Finanças', description: 'Organiza informações de faturas e contas a pagar para facilitar conferência e acompanhamento.', capabilities: ['Extração de campos de faturas', 'Organização por vencimento', 'Detecção de informações ausentes', 'Resumo de contas a pagar'], useCases: ['Conferir faturas recebidas', 'Organizar vencimentos', 'Preparar uma lista de pagamentos'], inputs: ['Dados ou texto das faturas', 'Regras de conferência', 'Datas de vencimento'], outputs: ['Tabela de faturas', 'Pendências de conferência', 'Agenda de vencimentos'], integrations: ['PDF via texto extraído', 'CSV', 'Planilhas'], pricing: 'free' },
  { name: 'Price Strategy', category: 'Finanças', description: 'Estrutura análises de preço com base em custos, margens, posicionamento e cenários comerciais.', capabilities: ['Cálculo de margem e markup', 'Comparação de cenários', 'Mapeamento de fatores de preço', 'Organização de hipóteses'], useCases: ['Revisar preço de um produto', 'Simular descontos', 'Comparar faixas de preço'], inputs: ['Custos e despesas', 'Preço atual', 'Objetivo comercial e cenário'], outputs: ['Simulações de preço', 'Margens estimadas', 'Premissas e riscos da análise'], integrations: ['Planilhas', 'CSV'], pricing: 'paid', price: 'R$ 34' },

  // Lifestyle
  { name: 'Habit Builder', category: 'Lifestyle', description: 'Converte objetivos pessoais em hábitos pequenos, acompanháveis e compatíveis com a rotina disponível.', capabilities: ['Definição de hábitos simples', 'Planejamento de gatilhos e frequência', 'Revisão de consistência', 'Ajustes graduais de metas'], useCases: ['Começar um novo hábito', 'Reorganizar uma rotina', 'Rever metas que ficaram difíceis de manter'], inputs: ['Objetivo pessoal', 'Disponibilidade semanal', 'Preferências e obstáculos'], outputs: ['Plano de hábitos', 'Rotina inicial', 'Perguntas de revisão'], integrations: ['Texto', 'Planilhas'], pricing: 'free' },
  { name: 'Trip Sketch', category: 'Lifestyle', description: 'Ajuda a montar roteiros de viagem equilibrando interesses, duração, deslocamentos e orçamento informado.', capabilities: ['Organização de destinos e atividades', 'Distribuição de atividades por dia', 'Estimativa de orçamento informado', 'Checklist pré-viagem'], useCases: ['Planejar uma viagem curta', 'Organizar uma viagem em grupo', 'Comparar opções de roteiro'], inputs: ['Destino e datas', 'Preferências do grupo', 'Orçamento e ritmo de viagem'], outputs: ['Roteiro por dia', 'Checklist de preparação', 'Estimativa organizada de custos'], integrations: ['Planilhas', 'Mapas e links fornecidos pelo usuário'], pricing: 'paid', price: 'R$ 19' },
  { name: 'Study Companion', category: 'Lifestyle', description: 'Organiza sessões de estudo e transforma conteúdos e objetivos em um plano de aprendizagem realista.', capabilities: ['Divisão de temas por sessão', 'Planejamento de revisões', 'Criação de perguntas de prática', 'Acompanhamento de dificuldades'], useCases: ['Planejar uma semana de estudos', 'Revisar um conteúdo', 'Preparar-se para uma avaliação'], inputs: ['Matérias e conteúdos', 'Prazo e disponibilidade', 'Dificuldades percebidas'], outputs: ['Plano de estudo', 'Questões de revisão', 'Lista de tópicos para reforçar'], integrations: ['Texto', 'Documentos de estudo'], pricing: 'free' },
  { name: 'Reading Guide', category: 'Lifestyle', description: 'Acompanha leituras, organiza ideias principais e propõe perguntas para aprofundar a compreensão.', capabilities: ['Registro de progresso', 'Resumo de capítulos fornecidos', 'Organização de citações e ideias', 'Perguntas de reflexão'], useCases: ['Manter um diário de leitura', 'Revisar capítulos', 'Preparar uma discussão sobre um livro'], inputs: ['Título e trecho lido', 'Objetivo da leitura', 'Notas pessoais'], outputs: ['Registro de leitura', 'Síntese de ideias', 'Perguntas para reflexão'], integrations: ['Texto', 'Planilhas'], pricing: 'paid', price: 'R$ 14' },
  { name: 'Event Planner', category: 'Lifestyle', description: 'Organiza tarefas, cronograma e orçamento para eventos pessoais ou pequenos encontros.', capabilities: ['Checklist por etapa', 'Organização de convidados', 'Cronograma do evento', 'Controle de orçamento previsto'], useCases: ['Planejar uma comemoração', 'Organizar um encontro', 'Distribuir tarefas entre participantes'], inputs: ['Tipo e data do evento', 'Número de participantes', 'Orçamento e preferências'], outputs: ['Plano de organização', 'Checklist de tarefas', 'Cronograma e orçamento'], integrations: ['Planilhas', 'Calendário'], pricing: 'paid', price: 'R$ 24' },

  // Marketing
  { name: 'Social Planner', category: 'Marketing', description: 'Planeja calendários editoriais e distribui conteúdos entre canais com objetivos bem definidos.', capabilities: ['Pilares editoriais', 'Calendário de publicações', 'Adaptação por canal', 'Sugestões de formatos'], useCases: ['Planejar o mês de conteúdo', 'Organizar campanhas sazonais', 'Equilibrar conteúdo educativo e comercial'], inputs: ['Objetivos e público', 'Canais de comunicação', 'Frequência de publicação'], outputs: ['Calendário editorial', 'Pautas por canal', 'Briefings de conteúdo'], integrations: ['Planilhas', 'Calendários editoriais'], pricing: 'free' },
  { name: 'Copy Lab', category: 'Marketing', description: 'Escreve e revisa textos comerciais com foco em clareza, proposta de valor e chamada para ação.', capabilities: ['Títulos e chamadas', 'Textos para páginas e anúncios', 'Variações para testes', 'Revisão de clareza e tom'], useCases: ['Escrever uma landing page', 'Criar anúncios', 'Revisar uma oferta comercial'], inputs: ['Produto e proposta de valor', 'Público-alvo', 'Canal e objetivo da peça'], outputs: ['Texto principal', 'Variações de copy', 'Sugestões de CTA'], integrations: ['Briefings', 'Guias de marca'], pricing: 'paid', price: 'R$ 29' },
  { name: 'SEO Scout', category: 'Marketing', description: 'Estrutura pautas e recomendações de SEO a partir do tema, intenção de busca e conteúdo existente.', capabilities: ['Mapeamento de intenção de busca', 'Estrutura de tópicos', 'Revisão de títulos e metadados', 'Sugestão de links internos'], useCases: ['Planejar um artigo', 'Revisar uma página', 'Organizar um cluster de conteúdo'], inputs: ['Tema e público', 'Conteúdo atual', 'Objetivo orgânico'], outputs: ['Briefing SEO', 'Estrutura de conteúdo', 'Checklist de otimização'], integrations: ['Planilhas', 'Conteúdo do site exportado'], pricing: 'paid', price: 'R$ 39' },
  { name: 'Email Campaigner', category: 'Marketing', description: 'Planeja campanhas de e-mail, segmentações e sequências de comunicação sem perder consistência de marca.', capabilities: ['Estrutura de campanhas', 'Sequências de e-mails', 'Segmentação por contexto', 'Revisão de assunto e CTA'], useCases: ['Preparar uma newsletter', 'Planejar uma sequência de boas-vindas', 'Criar uma campanha de lançamento'], inputs: ['Objetivo e oferta', 'Perfil dos destinatários', 'Tom de voz e calendário'], outputs: ['Sequência de e-mails', 'Assuntos e CTAs', 'Plano de envio para revisão'], integrations: ['CSV', 'Plataformas de e-mail via exportação'], pricing: 'free' },
  { name: 'Brand Positioning', category: 'Marketing', description: 'Ajuda a definir posicionamento, diferenciais e mensagens centrais para uma marca ou produto.', capabilities: ['Mapeamento de público e contexto', 'Proposta de valor', 'Diferenciação competitiva informada', 'Mensagens-chave'], useCases: ['Refinar posicionamento de marca', 'Preparar um lançamento', 'Alinhar discurso comercial e marketing'], inputs: ['Produto e mercado', 'Públicos prioritários', 'Diferenciais e concorrentes conhecidos'], outputs: ['Declaração de posicionamento', 'Mensagens-chave', 'Hipóteses a validar'], integrations: ['Briefings', 'Pesquisa de mercado fornecida'], pricing: 'paid', price: 'R$ 34' },

  // Operações
  { name: 'SOP Builder', category: 'Operações', description: 'Transforma atividades recorrentes em procedimentos operacionais claros, com etapas e critérios de conclusão.', capabilities: ['Mapeamento de processos', 'Criação de procedimentos passo a passo', 'Definição de responsáveis', 'Critérios de qualidade'], useCases: ['Documentar uma rotina de equipe', 'Padronizar uma operação', 'Preparar treinamento interno'], inputs: ['Descrição do processo', 'Papéis envolvidos', 'Regras e exceções'], outputs: ['Procedimento operacional', 'Checklist de execução', 'Pontos de controle'], integrations: ['Documentos', 'Planilhas'], pricing: 'free' },
  { name: 'Project Pulse', category: 'Operações', description: 'Resume o andamento de projetos, destaca dependências e organiza riscos e próximos passos.', capabilities: ['Resumo de status', 'Mapeamento de dependências', 'Identificação de riscos', 'Preparação de atualizações'], useCases: ['Preparar uma reunião de status', 'Revisar um cronograma', 'Identificar bloqueios'], inputs: ['Tarefas e responsáveis', 'Prazos e dependências', 'Status atual'], outputs: ['Resumo executivo', 'Lista de riscos', 'Próximas ações sugeridas'], integrations: ['CSV', 'Planilhas', 'Ferramentas de projeto via exportação'], pricing: 'paid', price: 'R$ 39' },
  { name: 'Stock Monitor', category: 'Operações', description: 'Organiza informações de estoque e sinaliza itens que exigem reposição ou conferência.', capabilities: ['Classificação de itens', 'Cálculo de níveis de reposição informados', 'Identificação de divergências', 'Resumo de movimentações'], useCases: ['Revisar estoque de uma loja', 'Planejar compras', 'Encontrar itens com baixa movimentação'], inputs: ['Lista de produtos', 'Entradas e saídas', 'Estoque mínimo desejado'], outputs: ['Resumo de estoque', 'Itens para conferência', 'Sugestões de reposição'], integrations: ['CSV', 'Planilhas'], pricing: 'paid', price: 'R$ 29' },
  { name: 'Process Mapper', category: 'Operações', description: 'Desenha o fluxo de um processo e evidencia gargalos, decisões e oportunidades de simplificação.', capabilities: ['Mapeamento de etapas', 'Identificação de retrabalho', 'Pontos de decisão', 'Propostas de melhoria'], useCases: ['Documentar um processo atual', 'Revisar uma jornada interna', 'Preparar uma melhoria operacional'], inputs: ['Descrição das atividades', 'Papéis e áreas', 'Problemas observados'], outputs: ['Fluxo textual do processo', 'Gargalos identificados', 'Plano de melhoria inicial'], integrations: ['Mermaid', 'Documentos', 'Planilhas'], pricing: 'free' },
  { name: 'Supplier Desk', category: 'Operações', description: 'Organiza dados de fornecedores, critérios de avaliação e pontos pendentes de acompanhamento.', capabilities: ['Comparação de fornecedores', 'Matriz de critérios', 'Registro de pendências', 'Resumo de avaliações'], useCases: ['Comparar propostas recebidas', 'Organizar cadastro de fornecedores', 'Preparar uma revisão de contrato'], inputs: ['Propostas e dados dos fornecedores', 'Critérios de avaliação', 'Prazos e condições'], outputs: ['Tabela comparativa', 'Pendências por fornecedor', 'Resumo para decisão'], integrations: ['CSV', 'Planilhas', 'Documentos'], pricing: 'paid', price: 'R$ 24' },

  // Produtividade
  { name: 'Meeting Brief', category: 'Produtividade', description: 'Transforma anotações de reuniões em decisões, responsáveis e próximos passos fáceis de acompanhar.', capabilities: ['Resumo estruturado', 'Extração de decisões', 'Identificação de responsáveis', 'Lista de tarefas e prazos mencionados'], useCases: ['Organizar notas de reunião', 'Preparar uma ata', 'Compartilhar encaminhamentos com a equipe'], inputs: ['Transcrição ou anotações', 'Participantes', 'Contexto da reunião'], outputs: ['Ata resumida', 'Decisões registradas', 'Lista de ações'], integrations: ['Texto', 'Documentos', 'Transcrições exportadas'], pricing: 'free' },
  { name: 'Priority Matrix', category: 'Produtividade', description: 'Ajuda a ordenar tarefas por impacto, urgência, esforço e dependências para facilitar a execução.', capabilities: ['Priorização de tarefas', 'Identificação de dependências', 'Estimativa qualitativa de esforço', 'Planejamento de próximos passos'], useCases: ['Organizar uma lista extensa', 'Definir foco da semana', 'Replanejar tarefas atrasadas'], inputs: ['Lista de tarefas', 'Prazos e impacto', 'Tempo disponível'], outputs: ['Matriz de prioridades', 'Plano de execução', 'Itens a delegar ou revisar'], integrations: ['CSV', 'Planilhas', 'Ferramentas de tarefas via exportação'], pricing: 'paid', price: 'R$ 19' },
  { name: 'Research Brief', category: 'Produtividade', description: 'Estrutura pesquisas e organiza informações coletadas em um briefing claro, com lacunas e fontes a verificar.', capabilities: ['Definição de perguntas de pesquisa', 'Organização de notas e fontes', 'Síntese de informações', 'Registro de lacunas'], useCases: ['Começar uma pesquisa de mercado', 'Preparar um briefing interno', 'Organizar referências para um projeto'], inputs: ['Tema e objetivo', 'Materiais coletados', 'Público do briefing'], outputs: ['Briefing organizado', 'Resumo de achados', 'Lista de questões em aberto'], integrations: ['Documentos', 'Links fornecidos', 'Planilhas'], pricing: 'free' },
  { name: 'Task Flow', category: 'Produtividade', description: 'Converte objetivos e demandas em tarefas menores, sequenciadas e com critérios claros de conclusão.', capabilities: ['Decomposição de objetivos', 'Sequenciamento de tarefas', 'Identificação de dependências', 'Critérios de conclusão'], useCases: ['Planejar uma entrega', 'Organizar um projeto pessoal', 'Transformar uma ideia em plano de ação'], inputs: ['Objetivo final', 'Prazo e disponibilidade', 'Restrições conhecidas'], outputs: ['Plano em etapas', 'Lista de tarefas', 'Marcos de acompanhamento'], integrations: ['Planilhas', 'Kanban via exportação'], pricing: 'paid', price: 'R$ 19' },
  { name: 'Doc Formatter', category: 'Produtividade', description: 'Reorganiza textos extensos em documentos bem estruturados, consistentes e fáceis de consultar.', capabilities: ['Organização de seções', 'Padronização de títulos', 'Revisão de clareza', 'Criação de sumários e listas'], useCases: ['Formatar um relatório', 'Organizar uma proposta', 'Padronizar documentos internos'], inputs: ['Texto original', 'Padrão de formatação', 'Público e finalidade'], outputs: ['Documento estruturado', 'Sugestões de revisão', 'Checklist de consistência'], integrations: ['Markdown', 'DOCX via conteúdo fornecido', 'Texto'], pricing: 'free' },
]

const additionalAgents: Agent[] = agentSeeds.map((seed) => ({
  ...seed,
  accent: categoryAccents[seed.category] ?? '#ff5500',
  creator: 'ScaleLess',
  rating: 'Novo',
  reviews: '0',
  longDescription: `${seed.description} O agente conduz o trabalho a partir do contexto informado, organiza as informações relevantes e entrega resultados estruturados para apoiar a próxima decisão. Ele sinaliza dados ausentes e diferencia sugestões de ações efetivamente realizadas.`,
  prompt: `Você é ${seed.name}, um agente especializado na categoria ${seed.category}. ${seed.description} Conduza a tarefa com clareza, considerando o objetivo, o público, o contexto e as restrições informadas. Suas principais responsabilidades são: ${seed.capabilities.join('; ')}. Considere especialmente estes usos: ${seed.useCases.join('; ')}. Antes de concluir, verifique se há informações essenciais ausentes. Não invente dados, fontes, resultados ou ações externas; sinalize premissas e limitações. Organize a resposta em resultado, pontos de atenção e próximos passos quando isso fizer sentido.`,
  model: 'LLM generativo com instruções especializadas',
  difficulty: 'Iniciante',
  updatedAt: 'Dezembro de 2026',
}))

const agents: Agent[] = [...featuredAgents, ...additionalAgents]

export default function App() {
  const [query, setQuery] = useState('')
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'))
  const [page, setPage] = useState<Page>(getPageFromPath)
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null)
  const [authAgent, setAuthAgent] = useState<Agent | undefined>()
  const [authAgentAction, setAuthAgentAction] = useState<AgentAction | undefined>()
  const [authChecked, setAuthChecked] = useState(false)
  const [authUser, setAuthUser] = useState<{ id: string; email: string; displayName: string | null } | null>(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('sl-theme', theme) } catch { /* preferência local indisponível */ }
  }, [theme])

  useEffect(() => {
    let active = true

    const validateSession = async () => {
      const session = api.auth.getSession()

      if (!session) {
        if (active) {
          setAuthUser(null)
          setAuthChecked(true)
          if (window.location.pathname.startsWith('/workspace')) {
            window.history.replaceState({}, '', '/entrar')
            setPage('login')
          }
        }
        return
      }

      try {
        const response = await api.auth.me()
        if (!active) return
        setAuthUser(response.data.user)
        setAuthChecked(true)
      } catch {
        api.auth.clearSession()
        if (!active) return
        setAuthUser(null)
        setAuthChecked(true)
        if (window.location.pathname.startsWith('/workspace')) {
          window.history.replaceState({}, '', '/entrar')
          setPage('login')
        }
      }
    }

    validateSession()

    const onPopState = () => {
      const nextPage = getPageFromPath()
      setPage(nextPage)
      if (nextPage === 'workspace' && !api.auth.getSession()) {
        window.history.replaceState({}, '', '/entrar')
        setPage('login')
      }
    }

    window.addEventListener('popstate', onPopState)
    return () => {
      active = false
      window.removeEventListener('popstate', onPopState)
    }
  }, [])

  const navigate = (nextPage: Page) => {
    const path = nextPage === 'login' ? '/entrar' : nextPage === 'signup' ? '/criar-conta' : nextPage === 'workspace' ? '/workspace' : '/'

    if (nextPage === 'workspace') {
      api.auth.me()
        .then((response) => {
          setAuthUser(response.data.user)
          setAuthChecked(true)
          if (window.location.pathname !== path) window.history.pushState({}, '', path)
          setPage('workspace')
        })
        .catch(() => {
          api.auth.clearSession()
          setAuthUser(null)
          setAuthChecked(true)
          if (window.location.pathname !== '/entrar') window.history.pushState({}, '', '/entrar')
          setPage('login')
        })
      return
    }

    if (window.location.pathname !== path) window.history.pushState({}, '', path)
    setPage(nextPage)
    if (nextPage === 'marketplace') {
      setAuthAgent(undefined)
      setAuthAgentAction(undefined)
    }
  }

  const openAuthForAgent = (agent: Agent) => {
    setAuthAgent(agent)
    setAuthAgentAction(agent.pricing === 'free' ? 'use' : 'buy')
    setSelectedAgent(null)
    navigate('signup')
  }

  const openAuth = (nextPage: Page) => {
    setAuthAgent(undefined)
    setAuthAgentAction(undefined)
    navigate(nextPage)
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return agents.filter((a) =>
      !q || [a.name, a.description, a.category, a.creator].join(' ').toLowerCase().includes(q)
    )
  }, [query])

  const clear = () => setQuery('')

  const stats = useMemo(() => ({
    agents: agents.length,
    free: agents.filter((a) => a.pricing === 'free').length,
    categories: new Set(agents.map((a) => a.category)).size,
  }), [])

  if (page === 'workspace') {
    if (!authChecked) {
      return <div className="workspace-loading"><span className="workspace-loading-mark" />Carregando seu workspace...</div>
    }

    if (!authUser) {
      return null
    }

    return (
      <Workspace
        user={authUser}
        theme={theme}
        onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        onNavigate={navigate}
        onLogout={() => {
          api.auth.clearSession()
          setAuthUser(null)
          navigate('marketplace')
        }}
      />
    )
  }

  if (page !== 'marketplace') {
    return (
      <AuthPage
        mode={page as AuthMode}
        theme={theme}
        onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        onNavigate={(nextPage) => navigate(nextPage)}
        stats={stats}
        agentName={authAgent?.name}
        agentAction={authAgentAction}
      />
    )
  }

  return (
    <>
      <Navbar theme={theme} onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')} onNavigate={openAuth} isAuthenticated={Boolean(authUser)} />
      <main className="container">
        <Hero />
        <SectionAgent
          items={filtered}
          all={agents}
          query={query}
          onQuery={setQuery}
          onClear={clear}
          onSelect={setSelectedAgent}
        />
      </main>
      <Footer onNavigate={() => navigate('marketplace')} />
      {selectedAgent && <AgentDetailsModal agent={selectedAgent} onClose={() => setSelectedAgent(null)} onContinue={openAuthForAgent} />}
    </>
  )
}
