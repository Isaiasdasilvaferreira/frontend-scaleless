import { useMemo, useState, type FormEvent } from 'react'
import {
  Activity,
  ArrowRight,
  Bot,
  Boxes,
  Check,
  CircleHelp,
  Code2,
  CreditCard,
  ExternalLink,
  Eye,
  FileCode2,
  Globe2,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Menu,
  Moon,
  Plus,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sun,
  UserRound,
  Wallet,
  X,
  Plug,
  ChartNoAxesCombined,
  PackagePlus,
  type LucideIcon,
} from 'lucide-react'
import Logo from '../logo/logo'
import './workspace.css'

type WorkspaceMode = 'user' | 'developer'
type WorkspacePage =
  | 'overview'
  | 'agents'
  | 'integrations'
  | 'billing'
  | 'settings'
  | 'dev-overview'
  | 'dev-agents'
  | 'publish'
  | 'sales'
type Theme = 'light' | 'dark'

interface WorkspaceUser {
  id: string
  email: string
  displayName: string | null
}

interface Props {
  user: WorkspaceUser
  theme: Theme
  onToggleTheme: () => void
  onNavigate: (page: 'marketplace' | 'login' | 'signup' | 'workspace') => void
  onLogout: () => void
}

interface NavItem {
  id: WorkspacePage
  label: string
  icon: LucideIcon
}

const userNavigation: NavItem[] = [
  { id: 'overview', label: 'Visão geral', icon: LayoutDashboard },
  { id: 'agents', label: 'Meus agentes', icon: Bot },
  { id: 'integrations', label: 'Integrações', icon: Plug },
]

const accountNavigation: NavItem[] = [
  { id: 'billing', label: 'Plano e pagamentos', icon: CreditCard },
  { id: 'settings', label: 'Configurações', icon: Settings },
]

const developerNavigation: NavItem[] = [
  { id: 'dev-overview', label: 'Visão geral', icon: LayoutDashboard },
  { id: 'dev-agents', label: 'Meus agentes', icon: Boxes },
  { id: 'publish', label: 'Publicar agente', icon: PackagePlus },
  { id: 'sales', label: 'Vendas e desempenho', icon: ChartNoAxesCombined },
]

function getInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('') || 'U'
}

export default function Workspace({ user, theme, onToggleTheme, onNavigate, onLogout }: Props) {
  const [mode, setMode] = useState<WorkspaceMode>('user')
  const [activePage, setActivePage] = useState<WorkspacePage>('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [settingsSection, setSettingsSection] = useState<'profile' | 'security' | 'notifications' | 'preferences'>('profile')
  const [agentName, setAgentName] = useState('')
  const [agentCategory, setAgentCategory] = useState('')
  const [agentDescription, setAgentDescription] = useState('')
  const [agentRepository, setAgentRepository] = useState('')
  const [agentFramework, setAgentFramework] = useState('')
  const [publishNotice, setPublishNotice] = useState('')
  const displayName = user.displayName?.trim() || user.email.split('@')[0] || 'Usuário'
  const firstName = displayName.split(/\s+/)[0]
  const initials = useMemo(() => getInitials(displayName), [displayName])

  const pageTitle: Record<WorkspacePage, string> = {
    overview: 'Visão geral',
    agents: 'Meus agentes',
    integrations: 'Integrações',
    billing: 'Plano e pagamentos',
    settings: 'Configurações',
    'dev-overview': 'Visão geral',
    'dev-agents': 'Meus agentes',
    publish: 'Publicar agente',
    sales: 'Vendas e desempenho',
  }

  const selectPage = (page: WorkspacePage) => {
    setActivePage(page)
    setSidebarOpen(false)
  }

  const switchMode = (nextMode: WorkspaceMode) => {
    setMode(nextMode)
    setActivePage(nextMode === 'user' ? 'overview' : 'dev-overview')
    setSidebarOpen(false)
  }

  const handlePublishSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPublishNotice('O formulário está pronto. O envio para análise será habilitado após a integração do fluxo de publicação com o backend.')
  }

  const renderNavigation = (items: NavItem[]) => items.map(({ id, label, icon: Icon }) => (
    <button
      key={id}
      type="button"
      className={`workspace-nav-link${activePage === id ? ' is-active' : ''}`}
      onClick={() => selectPage(id)}
    >
      <Icon size={17} strokeWidth={1.8} />
      <span>{label}</span>
      {id === 'agents' && <span className="workspace-nav-count">0</span>}
    </button>
  ))

  return (
    <div className="workspace-shell" data-workspace-mode={mode}>
      {sidebarOpen && <button className="workspace-overlay" type="button" aria-label="Fechar menu" onClick={() => setSidebarOpen(false)} />}
      <aside className={`workspace-sidebar${sidebarOpen ? ' is-open' : ''}`}>
        <div className="workspace-sidebar-top">
          <button className="workspace-brand" type="button" onClick={() => onNavigate('marketplace')}>
            <Logo size={32} />
            <span>ScaleLess</span>
          </button>
          <button className="workspace-close-mobile" type="button" aria-label="Fechar menu" onClick={() => setSidebarOpen(false)}><X size={19} /></button>
        </div>

        <div className="workspace-mode-switcher">
          <span className="workspace-mode-label">AMBIENTE ATUAL</span>
          <button type="button" className={`workspace-mode-option${mode === 'user' ? ' is-selected' : ''}`} onClick={() => switchMode('user')}>
            <span className="workspace-mode-icon"><UserRound size={16} /></span>
            <span><strong>Área do usuário</strong><small>Comprar e utilizar agentes</small></span>
            {mode === 'user' && <Check size={15} />}
          </button>
          <button type="button" className={`workspace-mode-option${mode === 'developer' ? ' is-selected' : ''}`} onClick={() => switchMode('developer')}>
            <span className="workspace-mode-icon developer"><Code2 size={16} /></span>
            <span><strong>Developer Studio</strong><small>Publicar e gerenciar agentes</small></span>
            {mode === 'developer' && <Check size={15} />}
          </button>
        </div>

        {mode === 'user' ? (
          <>
            <div className="workspace-nav-section">
              <span className="workspace-nav-label">ESPAÇO DO USUÁRIO</span>
              <nav>{renderNavigation(userNavigation)}</nav>
            </div>
            <div className="workspace-nav-section workspace-nav-secondary">
              <span className="workspace-nav-label">CONTA</span>
              <nav>{renderNavigation(accountNavigation)}</nav>
            </div>
          </>
        ) : (
          <>
            <div className="workspace-nav-section">
              <span className="workspace-nav-label">DESENVOLVIMENTO</span>
              <nav>{renderNavigation(developerNavigation)}</nav>
            </div>
            <div className="workspace-developer-status">
              <span className="workspace-status-dot" />
              <span><strong>Developer Studio</strong><small>Ambiente de publicação</small></span>
            </div>
          </>
        )}

        <div className="workspace-sidebar-bottom">
          <div className="workspace-help-card">
            <span className="workspace-help-icon"><CircleHelp size={17} /></span>
            <strong>Central de ajuda</strong>
            <p>Consulte orientações sobre sua conta e o uso da ScaleLess.</p>
            <button type="button" onClick={() => selectPage('settings')}>Acessar configurações <ArrowRight size={13} /></button>
          </div>
          <button className="workspace-user" type="button" onClick={() => { setMode('user'); selectPage('settings') }}>
            <span className="workspace-avatar">{initials}</span>
            <span className="workspace-user-copy"><strong>{displayName}</strong><small>{user.email}</small></span>
            <Settings size={16} />
          </button>
        </div>
      </aside>

      <main className="workspace-main">
        <header className="workspace-topbar">
          <div className="workspace-topbar-left">
            <button className="workspace-mobile-menu" type="button" aria-label="Abrir menu" onClick={() => setSidebarOpen(true)}><Menu size={20} /></button>
            <div className="workspace-breadcrumb">
              <span>{mode === 'developer' ? 'Developer Studio' : 'Workspace'}</span>
              <span className="workspace-breadcrumb-separator">/</span>
              <strong>{pageTitle[activePage]}</strong>
            </div>
          </div>
          <div className="workspace-topbar-actions">
            <span className={`workspace-mode-badge ${mode}`}>{mode === 'developer' ? <Code2 size={13} /> : <UserRound size={13} />}{mode === 'developer' ? 'Desenvolvedor' : 'Consumidor'}</span>
            <button className="workspace-icon-button" type="button" onClick={onToggleTheme} aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
            <button className="workspace-marketplace-button" type="button" onClick={() => onNavigate('marketplace')}><ShoppingBag size={16} /><span>Explorar catálogo</span><ExternalLink size={13} /></button>
            <button className="workspace-logout-button" type="button" onClick={onLogout} title="Sair da conta" aria-label="Sair da conta"><LogOut size={17} /></button>
          </div>
        </header>

        <div className="workspace-content">
          {activePage === 'overview' && (
            <>
              <section className="workspace-welcome">
                <div><span className="workspace-eyebrow"><span /> SEU AMBIENTE DE TRABALHO</span><h1>Olá, {firstName}.</h1><p>Seus agentes, compras e recursos em um só lugar.</p></div>
                <button className="workspace-primary-button" type="button" onClick={() => onNavigate('marketplace')}><Plus size={17} /> Encontrar agentes</button>
              </section>
              <section className="workspace-stat-grid">
                <article className="workspace-stat-card"><div className="workspace-stat-heading"><span className="workspace-stat-icon orange"><Bot size={19} /></span><span className="workspace-stat-caption">AGENTES NA SUA CONTA</span></div><strong>0</strong><p>Agentes adquiridos ou gratuitos</p></article>
                <article className="workspace-stat-card"><div className="workspace-stat-heading"><span className="workspace-stat-icon purple"><Activity size={19} /></span><span className="workspace-stat-caption">AGENTES EM USO</span></div><strong>0</strong><p>Agentes disponíveis para execução</p></article>
                <article className="workspace-stat-card"><div className="workspace-stat-heading"><span className="workspace-stat-icon green"><Wallet size={19} /></span><span className="workspace-stat-caption">CONSUMO DO MÊS</span></div><strong>0 <small>créditos</small></strong><p>Consumo acumulado na plataforma</p></article>
              </section>
              <section className="workspace-main-grid">
                <article className="workspace-panel workspace-agents-panel">
                  <div className="workspace-panel-heading"><div><span className="workspace-section-kicker">SUA BIBLIOTECA</span><h2>Agentes disponíveis para você</h2></div><button className="workspace-text-button" type="button" onClick={() => selectPage('agents')}>Ver biblioteca <ArrowRight size={15} /></button></div>
                  <div className="workspace-empty-state"><div className="workspace-empty-visual"><span className="workspace-empty-orbit orbit-one" /><span className="workspace-empty-orbit orbit-two" /><span className="workspace-empty-core"><Bot size={27} /></span></div><h3>Sua biblioteca está vazia.</h3><p>Os agentes que você comprar ou adicionar gratuitamente ficarão disponíveis aqui para utilização.</p><button className="workspace-primary-button" type="button" onClick={() => onNavigate('marketplace')}>Explorar catálogo <ArrowRight size={16} /></button></div>
                </article>
                <article className="workspace-panel workspace-activity-panel"><div className="workspace-panel-heading"><div><span className="workspace-section-kicker">CONTA</span><h2>Comece por aqui</h2></div><span className="workspace-panel-heading-icon"><ShieldCheck size={18} /></span></div><div className="workspace-start-list"><div><span>01</span><p><strong>Encontre um agente</strong><small>Explore as soluções disponíveis no catálogo.</small></p></div><div><span>02</span><p><strong>Adicione à sua conta</strong><small>Compre ou adicione agentes gratuitos.</small></p></div><div><span>03</span><p><strong>Comece a utilizar</strong><small>Acesse seu agente pela biblioteca.</small></p></div></div></article>
              </section>
              <section className="workspace-developer-banner"><div className="workspace-developer-symbol"><Code2 size={23} /></div><div className="workspace-developer-copy"><span>PARA QUEM DESENVOLVE</span><h2>Publique seus agentes na ScaleLess.</h2><p>Gerencie suas soluções, acompanhe a análise da equipe e monitore o desempenho.</p></div><button type="button" onClick={() => switchMode('developer')}>Acessar Developer Studio <ArrowRight size={15} /></button></section>
            </>
          )}

          {activePage === 'agents' && (
            <section className="workspace-page-panel">
              <div className="workspace-page-heading"><div><span className="workspace-section-kicker">BIBLIOTECA PESSOAL</span><h1>Meus agentes</h1><p>Agentes comprados ou adicionados gratuitamente à sua conta.</p></div><button className="workspace-primary-button" type="button" onClick={() => onNavigate('marketplace')}><Plus size={17} /> Encontrar agentes</button></div>
              <div className="workspace-library-tabs"><span className="is-active">Todos os agentes <b>0</b></span><span>Comprados <b>0</b></span><span>Gratuitos <b>0</b></span></div>
              <div className="workspace-large-empty"><span className="workspace-large-empty-icon"><Bot size={30} /></span><h2>Nenhum agente na sua biblioteca</h2><p>Quando você comprar ou adicionar um agente gratuito, ele aparecerá aqui. Você poderá abrir o ambiente de utilização diretamente por esta página.</p><button className="workspace-primary-button" type="button" onClick={() => onNavigate('marketplace')}>Explorar catálogo <ArrowRight size={16} /></button></div>
            </section>
          )}

          {activePage === 'integrations' && (
            <section className="workspace-page-panel"><div className="workspace-page-heading"><div><span className="workspace-section-kicker">CONEXÕES EXTERNAS</span><h1>Integrações</h1><p>Gerencie conexões externas utilizadas pelos seus agentes.</p></div></div><div className="workspace-large-empty"><span className="workspace-large-empty-icon"><Plug size={29} /></span><h2>Nenhuma integração conectada</h2><p>As integrações disponíveis serão exibidas aqui conforme os agentes e conectores forem habilitados.</p></div></section>
          )}

          {activePage === 'billing' && (
            <section className="workspace-page-panel"><div className="workspace-page-heading"><div><span className="workspace-section-kicker">FINANCEIRO</span><h1>Plano e pagamentos</h1><p>Consulte suas compras, métodos de pagamento e consumo.</p></div></div><div className="workspace-billing-card"><div><span className="workspace-section-kicker">PLANO DA CONTA</span><h2>Plano gratuito</h2><p>O detalhamento de cobranças e assinaturas aparecerá nesta área quando o faturamento estiver integrado.</p></div><span className="workspace-plan-pill">ATIVO</span></div><div className="workspace-settings-row"><div><strong>Compras e recibos</strong><p>Consulte os agentes adquiridos e os comprovantes de pagamento.</p></div><span className="workspace-coming-soon">Disponível após integração</span></div><div className="workspace-settings-row"><div><strong>Métodos de pagamento</strong><p>Gerencie os meios de pagamento associados à sua conta.</p></div><span className="workspace-coming-soon">Disponível após integração</span></div></section>
          )}

          {activePage === 'dev-overview' && (
            <>
              <section className="workspace-welcome"><div><span className="workspace-eyebrow"><span /> DEVELOPER STUDIO</span><h1>Seu espaço de desenvolvimento.</h1><p>Publique, gerencie e acompanhe os resultados dos seus agentes.</p></div><button className="workspace-primary-button" type="button" onClick={() => selectPage('publish')}><Plus size={17} /> Publicar agente</button></section>
              <section className="workspace-stat-grid workspace-dev-stat-grid"><article className="workspace-stat-card"><div className="workspace-stat-heading"><span className="workspace-stat-icon orange"><Boxes size={19} /></span><span className="workspace-stat-caption">AGENTES PUBLICADOS</span></div><strong>0</strong><p>Soluções disponíveis no catálogo</p></article><article className="workspace-stat-card"><div className="workspace-stat-heading"><span className="workspace-stat-icon purple"><Eye size={19} /></span><span className="workspace-stat-caption">VISUALIZAÇÕES</span></div><strong>0</strong><p>Visualizações dos seus agentes</p></article><article className="workspace-stat-card"><div className="workspace-stat-heading"><span className="workspace-stat-icon green"><Wallet size={19} /></span><span className="workspace-stat-caption">RECEITA TOTAL</span></div><strong>R$ 0,00</strong><p>Receita acumulada com vendas</p></article></section>
              <section className="workspace-main-grid"><article className="workspace-panel"><div className="workspace-panel-heading"><div><span className="workspace-section-kicker">PORTFÓLIO</span><h2>Seus agentes</h2></div><button className="workspace-text-button" type="button" onClick={() => selectPage('dev-agents')}>Gerenciar <ArrowRight size={15} /></button></div><div className="workspace-empty-state"><div className="workspace-empty-visual"><span className="workspace-empty-orbit orbit-one" /><span className="workspace-empty-orbit orbit-two" /><span className="workspace-empty-core"><Code2 size={26} /></span></div><h3>Seu portfólio começa aqui.</h3><p>Cadastre seu primeiro agente e acompanhe o processo de avaliação e publicação.</p><button className="workspace-primary-button" type="button" onClick={() => selectPage('publish')}>Cadastrar agente <ArrowRight size={16} /></button></div></article><article className="workspace-panel"><div className="workspace-panel-heading"><div><span className="workspace-section-kicker">FLUXO DE PUBLICAÇÃO</span><h2>Etapas</h2></div><span className="workspace-panel-heading-icon"><ShieldCheck size={18} /></span></div><div className="workspace-start-list"><div><span>01</span><p><strong>Envio do agente</strong><small>Informações, código e documentação.</small></p></div><div><span>02</span><p><strong>Análise da equipe</strong><small>Qualidade, segurança e conformidade.</small></p></div><div><span>03</span><p><strong>Preparação e publicação</strong><small>Empacotamento e disponibilização.</small></p></div></div></article></section>
              <section className="workspace-dev-note"><ShieldCheck size={18} /><p><strong>Publicação com análise.</strong> Todo agente enviado passa por avaliação antes de ser disponibilizado no catálogo.</p></section>
            </>
          )}

          {activePage === 'dev-agents' && (
            <section className="workspace-page-panel"><div className="workspace-page-heading"><div><span className="workspace-section-kicker">PORTFÓLIO</span><h1>Meus agentes</h1><p>Gerencie os agentes que você desenvolveu e submeteu à ScaleLess.</p></div><button className="workspace-primary-button" type="button" onClick={() => selectPage('publish')}><Plus size={17} /> Publicar agente</button></div><div className="workspace-library-tabs"><span className="is-active">Todos <b>0</b></span><span>Em análise <b>0</b></span><span>Publicados <b>0</b></span><span>Requerem ajustes <b>0</b></span></div><div className="workspace-large-empty"><span className="workspace-large-empty-icon"><Boxes size={30} /></span><h2>Você ainda não publicou agentes</h2><p>Os agentes cadastrados aparecerão aqui com seus respectivos status, versões e indicadores.</p><button className="workspace-primary-button" type="button" onClick={() => selectPage('publish')}>Cadastrar primeiro agente <ArrowRight size={16} /></button></div></section>
          )}

          {activePage === 'publish' && (
            <section className="workspace-page-panel workspace-publish-page">
              <div className="workspace-page-heading"><div><span className="workspace-section-kicker">PUBLICAÇÃO</span><h1>Enviar um agente</h1><p>Apresente sua solução para avaliação e possível disponibilização no catálogo.</p></div><span className="workspace-review-badge"><ShieldCheck size={14} /> Análise obrigatória</span></div>
              <div className="workspace-publish-layout">
                <form className="workspace-publish-form" onSubmit={handlePublishSubmit}>
                  <div className="workspace-form-section"><div><h2>Informações do agente</h2><p>Descreva o que sua solução faz e para quem ela foi criada.</p></div><label>Nome do agente<input value={agentName} onChange={(event) => setAgentName(event.target.value)} placeholder="Ex.: Assistente de atendimento" required /></label><label>Categoria<select value={agentCategory} onChange={(event) => setAgentCategory(event.target.value)} required><option value="">Selecione uma categoria</option><option>Produtividade</option><option>Marketing</option><option>Atendimento</option><option>Finanças</option><option>Dados e análise</option><option>Desenvolvimento</option><option>Operações</option><option>Outra</option></select></label><label>Descrição<textarea value={agentDescription} onChange={(event) => setAgentDescription(event.target.value)} placeholder="Explique o problema que o agente resolve, suas funcionalidades e diferenciais." rows={5} required /></label></div>
                  <div className="workspace-form-section"><div><h2>Implementação</h2><p>Forneça as informações técnicas necessárias para a avaliação.</p></div><label>Repositório ou pacote de código<input value={agentRepository} onChange={(event) => setAgentRepository(event.target.value)} placeholder="https://github.com/usuario/repositorio" /></label><label>Framework ou tecnologia<input value={agentFramework} onChange={(event) => setAgentFramework(event.target.value)} placeholder="Ex.: Python, LangChain, Node.js..." /></label><div className="workspace-upload-placeholder"><FileCode2 size={20} /><div><strong>Documentação e arquivos complementares</strong><small>O envio de arquivos será habilitado na integração do backend.</small></div><span>Em breve</span></div></div>
                  <div className="workspace-form-actions"><p>Ao enviar, você declara que possui os direitos necessários sobre o código e os materiais apresentados.</p><button className="workspace-primary-button" type="submit"><PackagePlus size={16} /> Preparar submissão</button></div>
                  {publishNotice && <div className="workspace-form-notice"><ShieldCheck size={17} /><span>{publishNotice}</span></div>}
                </form>
                <aside className="workspace-publish-aside"><div className="workspace-publish-aside-card"><span className="workspace-section-kicker">COMO FUNCIONA</span><h3>Da submissão à publicação.</h3><div className="workspace-publish-steps"><div><span>1</span><p><strong>Postagem</strong><small>Você envia os dados e o código do agente.</small></p></div><div><span>2</span><p><strong>Análise da equipe</strong><small>Avaliamos segurança, qualidade e proposta.</small></p></div><div><span>3</span><p><strong>Preparação técnica</strong><small>O agente aprovado é empacotado e validado.</small></p></div><div><span>4</span><p><strong>Disponibilização</strong><small>O agente entra no catálogo da ScaleLess.</small></p></div></div></div><div className="workspace-publish-aside-card muted"><ShieldCheck size={19} /><strong>Segurança em primeiro lugar</strong><p>O código enviado não deve conter senhas, tokens ou credenciais expostas.</p></div></aside>
              </div>
            </section>
          )}

          {activePage === 'sales' && (
            <section className="workspace-page-panel"><div className="workspace-page-heading"><div><span className="workspace-section-kicker">ANÁLISE COMERCIAL</span><h1>Vendas e desempenho</h1><p>Acompanhe a performance comercial e a utilização dos agentes publicados.</p></div><span className="workspace-period-label">Visão geral</span></div><div className="workspace-stat-grid workspace-sales-grid"><article className="workspace-stat-card"><div className="workspace-stat-heading"><span className="workspace-stat-icon green"><Wallet size={19} /></span><span className="workspace-stat-caption">RECEITA BRUTA</span></div><strong>R$ 0,00</strong><p>Total de vendas confirmadas</p></article><article className="workspace-stat-card"><div className="workspace-stat-heading"><span className="workspace-stat-icon purple"><ShoppingBag size={19} /></span><span className="workspace-stat-caption">VENDAS</span></div><strong>0</strong><p>Transações concluídas</p></article><article className="workspace-stat-card"><div className="workspace-stat-heading"><span className="workspace-stat-icon orange"><Globe2 size={19} /></span><span className="workspace-stat-caption">CONVERSÃO</span></div><strong>0%</strong><p>Visualizações convertidas em vendas</p></article></div><div className="workspace-sales-placeholder"><ChartNoAxesCombined size={25} /><h2>Seus dados comerciais aparecerão aqui</h2><p>Após a publicação e as primeiras vendas, você poderá acompanhar receita, conversão, desempenho por agente e evolução ao longo do tempo.</p></div><div className="workspace-settings-row"><div><strong>Repasses e saldo disponível</strong><p>Consulte valores liberados, pendentes e o calendário de repasses.</p></div><span className="workspace-coming-soon">Integração financeira pendente</span></div></section>
          )}

          {activePage === 'settings' && (
            <section className="workspace-page-panel workspace-settings-page">
              <div className="workspace-page-heading"><div><span className="workspace-section-kicker">GERENCIAMENTO DA CONTA</span><h1>Configurações</h1><p>Gerencie seus dados, segurança e preferências da ScaleLess.</p></div></div>
              <div className="workspace-settings-layout">
                <nav className="workspace-settings-nav">
                  <button className={settingsSection === 'profile' ? 'is-active' : ''} type="button" onClick={() => setSettingsSection('profile')}><UserRound size={16} /> Perfil</button>
                  <button className={settingsSection === 'security' ? 'is-active' : ''} type="button" onClick={() => setSettingsSection('security')}><LockKeyhole size={16} /> Segurança</button>
                  <button className={settingsSection === 'notifications' ? 'is-active' : ''} type="button" onClick={() => setSettingsSection('notifications')}><Activity size={16} /> Notificações</button>
                  <button className={settingsSection === 'preferences' ? 'is-active' : ''} type="button" onClick={() => setSettingsSection('preferences')}><Settings size={16} /> Preferências</button>
                </nav>
                <div className="workspace-settings-detail">
                  {settingsSection === 'profile' && <><div className="workspace-settings-detail-heading"><h2>Informações do perfil</h2><p>Dados básicos associados à sua conta.</p></div><div className="workspace-profile-block"><span className="workspace-settings-avatar large">{initials}</span><div><strong>{displayName}</strong><p>Conta ScaleLess</p></div></div><div className="workspace-settings-field"><label>Nome de exibição</label><input value={displayName} readOnly /></div><div className="workspace-settings-field"><label>Endereço de e-mail</label><input value={user.email} readOnly /><small>O endereço de e-mail é gerenciado pelo sistema de autenticação.</small></div><div className="workspace-settings-field"><label>Identificador da conta</label><input value={user.id} readOnly /></div><div className="workspace-settings-info"><ShieldCheck size={17} /><span>Para alterar informações pessoais, será necessário habilitar a atualização de perfil no backend.</span></div></>}
                  {settingsSection === 'security' && <><div className="workspace-settings-detail-heading"><h2>Segurança e acesso</h2><p>Controles para proteger sua conta.</p></div><div className="workspace-settings-option"><div><strong>Senha</strong><p>Atualize sua senha periodicamente.</p></div><span className="workspace-coming-soon">Gerenciamento em breve</span></div><div className="workspace-settings-option"><div><strong>Autenticação em duas etapas</strong><p>Adicione uma camada extra de proteção à sua conta.</p></div><span className="workspace-coming-soon">Não configurado</span></div><div className="workspace-settings-option"><div><strong>Sessões ativas</strong><p>Revise os dispositivos conectados à sua conta.</p></div><span className="workspace-coming-soon">Em breve</span></div><div className="workspace-settings-info"><LockKeyhole size={17} /><span>As opções de segurança dependem de suporte adicional no serviço de autenticação.</span></div></>}
                  {settingsSection === 'notifications' && <><div className="workspace-settings-detail-heading"><h2>Notificações</h2><p>Escolha como deseja receber atualizações da plataforma.</p></div><div className="workspace-settings-option"><div><strong>Atualizações de agentes</strong><p>Novas versões e alterações nos agentes da sua biblioteca.</p></div><span className="workspace-coming-soon">Em breve</span></div><div className="workspace-settings-option"><div><strong>Compras e pagamentos</strong><p>Confirmações, recibos e atualizações de cobrança.</p></div><span className="workspace-coming-soon">Em breve</span></div><div className="workspace-settings-option"><div><strong>Comunicados da ScaleLess</strong><p>Novidades e informações relevantes sobre a plataforma.</p></div><span className="workspace-coming-soon">Em breve</span></div></>}
                  {settingsSection === 'preferences' && <><div className="workspace-settings-detail-heading"><h2>Preferências</h2><p>Personalize sua experiência na plataforma.</p></div><div className="workspace-settings-option"><div><strong>Aparência</strong><p>Escolha o tema da interface.</p></div><button className="workspace-secondary-button" type="button" onClick={onToggleTheme}>{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}{theme === 'dark' ? 'Modo claro' : 'Modo escuro'}</button></div><div className="workspace-settings-option"><div><strong>Idioma</strong><p>Idioma utilizado na interface da plataforma.</p></div><span className="workspace-language-tag">Português (Brasil)</span></div><div className="workspace-settings-option"><div><strong>Ambiente padrão</strong><p>Você pode alternar entre área do usuário e Developer Studio no menu lateral.</p></div><span className="workspace-language-tag">Área do usuário</span></div></>}
                  <div className="workspace-account-danger"><div><strong>Encerrar sessão</strong><p>Saia da sua conta neste dispositivo.</p></div><button className="workspace-danger-button" type="button" onClick={onLogout}><LogOut size={16} /> Sair da conta</button></div>
                </div>
              </div>
            </section>
          )}

          <footer className="workspace-footer"><span>© {new Date().getFullYear()} ScaleLess</span><span>Seu espaço para trabalhar com agentes de IA.</span></footer>
        </div>
      </main>
    </div>
  )
}
