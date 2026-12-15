import { useMemo, useState } from 'react'
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  Bot,
  Boxes,
  ChevronDown,
  CircleHelp,
  Command,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sun,
  X,
  Zap,
  Plug,
  Clock3,
  type LucideIcon,
} from 'lucide-react'
import Logo from '../logo/logo'
import './workspace.css'

type WorkspacePage = 'overview' | 'agents' | 'history' | 'integrations' | 'billing' | 'settings'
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

const navigation: { id: WorkspacePage; label: string; icon: LucideIcon }[] = [
  { id: 'overview' as const, label: 'Visão geral', icon: LayoutDashboard },
  { id: 'agents' as const, label: 'Meus agentes', icon: Bot },
  { id: 'history' as const, label: 'Histórico', icon: Clock3 },
  { id: 'integrations' as const, label: 'Integrações', icon: Plug },
]

const secondaryNavigation: { id: WorkspacePage; label: string; icon: LucideIcon }[] = [
  { id: 'billing' as const, label: 'Plano e consumo', icon: CreditCard },
  { id: 'settings' as const, label: 'Configurações', icon: Settings },
]

function getInitials(name: string) {
  return name
    .trim()
    .split(/\\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'U'
}

export default function Workspace({ user, theme, onToggleTheme, onNavigate, onLogout }: Props) {
  const [activePage, setActivePage] = useState<WorkspacePage>('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const displayName = user.displayName?.trim() || user.email.split('@')[0] || 'Usuário'
  const firstName = displayName.split(/\\s+/)[0]
  const initials = useMemo(() => getInitials(displayName), [displayName])

  const pageTitle = {
    overview: 'Visão geral',
    agents: 'Meus agentes',
    history: 'Histórico de atividades',
    integrations: 'Integrações',
    billing: 'Plano e consumo',
    settings: 'Configurações',
  }[activePage]

  const selectPage = (page: WorkspacePage) => {
    setActivePage(page)
    setSidebarOpen(false)
  }

  const renderNavigation = (items: { id: WorkspacePage; label: string; icon: LucideIcon }[]) => items.map(({ id, label, icon: Icon }) => (
    <button
      key={id}
      type="button"
      className={`workspace-nav-link${activePage === id ? ' is-active' : ''}`}
      onClick={() => selectPage(id)}
    >
      <Icon size={18} strokeWidth={1.8} />
      <span>{label}</span>
      {id === 'agents' && <span className="workspace-nav-count">0</span>}
    </button>
  ))

  return (
    <div className="workspace-shell">
      {sidebarOpen && <button className="workspace-overlay" type="button" aria-label="Fechar menu" onClick={() => setSidebarOpen(false)} />}
      <aside className={`workspace-sidebar${sidebarOpen ? ' is-open' : ''}`}>
        <div className="workspace-sidebar-top">
          <button className="workspace-brand" type="button" onClick={() => onNavigate('marketplace')}>
            <Logo size={34} />
            <span>ScaleLess</span>
          </button>
          <button className="workspace-close-mobile" type="button" aria-label="Fechar menu" onClick={() => setSidebarOpen(false)}>
            <X size={19} />
          </button>
        </div>

        <div className="workspace-account-switcher">
          <span className="workspace-account-icon"><Command size={17} /></span>
          <span className="workspace-account-copy">
            <strong>Workspace pessoal</strong>
            <small>Ambiente de trabalho</small>
          </span>
          <ChevronDown size={15} />
        </div>

        <div className="workspace-nav-section">
          <span className="workspace-nav-label">WORKSPACE</span>
          <nav>{renderNavigation(navigation)}</nav>
        </div>

        <div className="workspace-nav-section workspace-nav-secondary">
          <span className="workspace-nav-label">GERENCIAMENTO</span>
          <nav>{renderNavigation(secondaryNavigation)}</nav>
        </div>

        <div className="workspace-sidebar-bottom">
          <div className="workspace-help-card">
            <span className="workspace-help-icon"><CircleHelp size={17} /></span>
            <strong>Precisa de ajuda?</strong>
            <p>Encontre orientações para aproveitar melhor a ScaleLess.</p>
            <button type="button" onClick={() => selectPage('settings')}>Central de ajuda <ArrowRight size={13} /></button>
          </div>
          <button className="workspace-user" type="button" onClick={() => selectPage('settings')}>
            <span className="workspace-avatar">{initials}</span>
            <span className="workspace-user-copy">
              <strong>{displayName}</strong>
              <small>{user.email}</small>
            </span>
            <Settings size={16} />
          </button>
        </div>
      </aside>

      <main className="workspace-main">
        <header className="workspace-topbar">
          <div className="workspace-topbar-left">
            <button className="workspace-mobile-menu" type="button" aria-label="Abrir menu" onClick={() => setSidebarOpen(true)}>
              <Menu size={20} />
            </button>
            <div className="workspace-breadcrumb">
              <span>ScaleLess</span>
              <span className="workspace-breadcrumb-separator">/</span>
              <strong>{pageTitle}</strong>
            </div>
          </div>
          <div className="workspace-topbar-actions">
            <button className="workspace-icon-button" type="button" onClick={onToggleTheme} aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="workspace-marketplace-button" type="button" onClick={() => onNavigate('marketplace')}>
              <ShoppingBag size={16} />
              <span>Explorar catálogo</span>
              <ExternalLink size={13} />
            </button>
            <button className="workspace-logout-button" type="button" onClick={onLogout} title="Sair da conta" aria-label="Sair da conta">
              <LogOut size={17} />
            </button>
          </div>
        </header>

        <div className="workspace-content">
          {activePage === 'overview' && (
            <>
              <section className="workspace-welcome">
                <div>
                  <span className="workspace-eyebrow"><span /> SEU AMBIENTE DE TRABALHO</span>
                  <h1>Olá, {firstName}.</h1>
                  <p>Gerencie seus agentes e acompanhe suas atividades em um só lugar.</p>
                </div>
                <button className="workspace-primary-button" type="button" onClick={() => onNavigate('marketplace')}>
                  <Plus size={17} />
                  Encontrar agentes
                </button>
              </section>

              <section className="workspace-stat-grid" aria-label="Resumo da conta">
                <article className="workspace-stat-card">
                  <div className="workspace-stat-heading"><span className="workspace-stat-icon orange"><Bot size={19} /></span><span className="workspace-stat-caption">AGENTES INSTALADOS</span></div>
                  <strong>0</strong>
                  <p>Nenhum agente adicionado ainda</p>
                </article>
                <article className="workspace-stat-card">
                  <div className="workspace-stat-heading"><span className="workspace-stat-icon purple"><Activity size={19} /></span><span className="workspace-stat-caption">EXECUÇÕES</span></div>
                  <strong>0</strong>
                  <p>Suas atividades aparecerão aqui</p>
                </article>
                <article className="workspace-stat-card">
                  <div className="workspace-stat-heading"><span className="workspace-stat-icon green"><Zap size={19} /></span><span className="workspace-stat-caption">CONSUMO DO MÊS</span></div>
                  <strong>0 <small>créditos</small></strong>
                  <p>O consumo será atualizado conforme o uso</p>
                </article>
              </section>

              <section className="workspace-main-grid">
                <article className="workspace-panel workspace-agents-panel">
                  <div className="workspace-panel-heading">
                    <div>
                      <span className="workspace-section-kicker">SUA BIBLIOTECA</span>
                      <h2>Seus agentes</h2>
                    </div>
                    <button className="workspace-text-button" type="button" onClick={() => selectPage('agents')}>Ver todos <ArrowRight size={15} /></button>
                  </div>
                  <div className="workspace-empty-state">
                    <div className="workspace-empty-visual">
                      <span className="workspace-empty-orbit orbit-one" />
                      <span className="workspace-empty-orbit orbit-two" />
                      <span className="workspace-empty-core"><Bot size={27} /></span>
                    </div>
                    <h3>Seu workspace está pronto.</h3>
                    <p>Adicione seu primeiro agente para começar a automatizar tarefas e explorar as possibilidades da ScaleLess.</p>
                    <button className="workspace-primary-button" type="button" onClick={() => onNavigate('marketplace')}>
                      Explorar agentes <ArrowRight size={16} />
                    </button>
                  </div>
                </article>

                <article className="workspace-panel workspace-activity-panel">
                  <div className="workspace-panel-heading">
                    <div>
                      <span className="workspace-section-kicker">ACOMPANHAMENTO</span>
                      <h2>Atividade recente</h2>
                    </div>
                    <button className="workspace-panel-icon-button" type="button" onClick={() => selectPage('history')} aria-label="Abrir histórico"><ArrowDownRight size={17} /></button>
                  </div>
                  <div className="workspace-activity-empty">
                    <span><Clock3 size={21} /></span>
                    <strong>Nenhuma atividade por enquanto</strong>
                    <p>Quando você executar um agente, os registros aparecerão nesta área.</p>
                  </div>
                </article>
              </section>

              <section className="workspace-developer-banner">
                <div className="workspace-developer-symbol"><Boxes size={24} /></div>
                <div className="workspace-developer-copy">
                  <span>PARA QUEM CONSTRÓI</span>
                  <h2>Quer publicar seus próprios agentes?</h2>
                  <p>Conheça o programa de desenvolvedores da ScaleLess e leve suas soluções para o catálogo.</p>
                </div>
                <button type="button" onClick={() => selectPage('settings')}>Saiba mais <ArrowRight size={15} /></button>
              </section>
            </>
          )}

          {activePage === 'agents' && (
            <section className="workspace-page-panel">
              <div className="workspace-page-heading">
                <div><span className="workspace-section-kicker">BIBLIOTECA</span><h1>Meus agentes</h1><p>Os agentes que você adicionou à sua conta ficam disponíveis aqui.</p></div>
                <button className="workspace-primary-button" type="button" onClick={() => onNavigate('marketplace')}><Plus size={17} /> Encontrar agentes</button>
              </div>
              <div className="workspace-large-empty">
                <span className="workspace-large-empty-icon"><Bot size={30} /></span>
                <h2>Você ainda não tem agentes</h2>
                <p>Explore o catálogo e adicione agentes ao seu workspace para começar a utilizá-los.</p>
                <button className="workspace-primary-button" type="button" onClick={() => onNavigate('marketplace')}>Ir para o catálogo <ArrowRight size={16} /></button>
              </div>
            </section>
          )}

          {activePage === 'history' && (
            <section className="workspace-page-panel">
              <div className="workspace-page-heading"><div><span className="workspace-section-kicker">REGISTROS</span><h1>Histórico de atividades</h1><p>Acompanhe as execuções realizadas pelos seus agentes.</p></div></div>
              <div className="workspace-large-empty"><span className="workspace-large-empty-icon"><Clock3 size={29} /></span><h2>Nenhuma execução registrada</h2><p>Assim que você começar a utilizar seus agentes, o histórico será exibido aqui.</p></div>
            </section>
          )}

          {activePage === 'integrations' && (
            <section className="workspace-page-panel">
              <div className="workspace-page-heading"><div><span className="workspace-section-kicker">CONEXÕES</span><h1>Integrações</h1><p>Gerencie conexões externas utilizadas pelos seus agentes.</p></div></div>
              <div className="workspace-large-empty"><span className="workspace-large-empty-icon"><Plug size={29} /></span><h2>Nenhuma integração conectada</h2><p>As integrações compatíveis estarão disponíveis conforme os agentes forem adicionados.</p></div>
            </section>
          )}

          {activePage === 'billing' && (
            <section className="workspace-page-panel">
              <div className="workspace-page-heading"><div><span className="workspace-section-kicker">CONTA</span><h1>Plano e consumo</h1><p>Consulte seu plano e acompanhe o consumo da plataforma.</p></div></div>
              <div className="workspace-billing-card"><div><span className="workspace-section-kicker">PLANO ATUAL</span><h2>Plano gratuito</h2><p>Você está começando na ScaleLess. Os detalhes de cobrança serão exibidos nesta área.</p></div><span className="workspace-plan-pill">ATIVO</span></div>
            </section>
          )}

          {activePage === 'settings' && (
            <section className="workspace-page-panel">
              <div className="workspace-page-heading"><div><span className="workspace-section-kicker">PREFERÊNCIAS</span><h1>Configurações</h1><p>Informações da sua conta e preferências do workspace.</p></div></div>
              <div className="workspace-settings-card"><div className="workspace-settings-avatar">{initials}</div><div><span className="workspace-section-kicker">CONTA</span><h2>{displayName}</h2><p>{user.email}</p></div><ShieldCheck size={20} /></div>
              <div className="workspace-settings-row"><div><strong>Aparência</strong><p>Altere entre os temas claro e escuro.</p></div><button className="workspace-secondary-button" type="button" onClick={onToggleTheme}>{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}{theme === 'dark' ? 'Modo claro' : 'Modo escuro'}</button></div>
              <div className="workspace-settings-row"><div><strong>Sessão</strong><p>Encerre o acesso à sua conta neste dispositivo.</p></div><button className="workspace-danger-button" type="button" onClick={onLogout}><LogOut size={16} /> Sair da conta</button></div>
            </section>
          )}

          <footer className="workspace-footer">
            <span>© {new Date().getFullYear()} ScaleLess</span>
            <span>Seu espaço para trabalhar com agentes de IA.</span>
          </footer>
        </div>
      </main>
    </div>
  )
}
