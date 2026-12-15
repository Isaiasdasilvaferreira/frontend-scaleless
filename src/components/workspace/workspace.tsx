import { useMemo, useState, type ReactNode } from 'react'
import {
  Activity,
  ArrowRight,
  Bot,
  Boxes,
  Check,
  ChevronRight,
  Code2,
  CreditCard,
  ExternalLink,
  FileCode2,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Menu,
  Moon,
  PackagePlus,
  Plus,
  Plug,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sun,
  UserRound,
  Wallet,
  X,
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
type SettingsSection = 'profile' | 'security' | 'notifications' | 'preferences'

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
  { id: 'billing', label: 'Pagamentos', icon: CreditCard },
]

const developerNavigation: NavItem[] = [
  { id: 'dev-overview', label: 'Visão geral', icon: LayoutDashboard },
  { id: 'dev-agents', label: 'Meus agentes', icon: Boxes },
  { id: 'publish', label: 'Publicar agente', icon: PackagePlus },
  { id: 'sales', label: 'Vendas', icon: Wallet },
]

const pageTitles: Record<WorkspacePage, string> = {
  overview: 'Visão geral',
  agents: 'Meus agentes',
  integrations: 'Integrações',
  billing: 'Pagamentos',
  settings: 'Configurações',
  'dev-overview': 'Visão geral',
  'dev-agents': 'Meus agentes',
  publish: 'Publicar agente',
  sales: 'Vendas',
}

function getInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('') || 'U'
}

function PageHeader({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="workspace-page-heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action && <div className="workspace-page-heading-action">{action}</div>}
    </div>
  )
}

function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  note,
}: {
  icon: LucideIcon
  title: string
  description: string
  action?: ReactNode
  note?: string
}) {
  return (
    <div className="workspace-empty-state">
      <span className="workspace-empty-icon"><Icon size={22} strokeWidth={1.7} /></span>
      <h2>{title}</h2>
      <p>{description}</p>
      {action}
      {note && <span className="workspace-empty-note">{note}</span>}
    </div>
  )
}

export default function Workspace({ user, theme, onToggleTheme, onNavigate, onLogout }: Props) {
  const [mode, setMode] = useState<WorkspaceMode>('user')
  const [activePage, setActivePage] = useState<WorkspacePage>('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [settingsSection, setSettingsSection] = useState<SettingsSection>('profile')
  const [agentName, setAgentName] = useState('')
  const [agentCategory, setAgentCategory] = useState('')
  const [agentDescription, setAgentDescription] = useState('')
  const [agentRepository, setAgentRepository] = useState('')
  const [agentFramework, setAgentFramework] = useState('')
  const displayName = user.displayName?.trim() || user.email.split('@')[0] || 'Usuário'
  const initials = useMemo(() => getInitials(displayName), [displayName])

  const selectPage = (page: WorkspacePage) => {
    setActivePage(page)
    setSidebarOpen(false)
  }

  const switchMode = (nextMode: WorkspaceMode) => {
    setMode(nextMode)
    setActivePage(nextMode === 'user' ? 'overview' : 'dev-overview')
    setSidebarOpen(false)
  }

  const navigation = mode === 'user' ? userNavigation : developerNavigation

  const renderNavigation = () => navigation.map(({ id, label, icon: Icon }) => (
    <button
      key={id}
      type="button"
      className={`workspace-nav-link${activePage === id ? ' is-active' : ''}`}
      onClick={() => selectPage(id)}
      aria-current={activePage === id ? 'page' : undefined}
    >
      <Icon size={17} strokeWidth={1.8} />
      <span>{label}</span>
      {activePage === id && <span className="workspace-nav-indicator" />}
    </button>
  ))

  return (
    <div className="workspace-shell" data-workspace-mode={mode}>
      {sidebarOpen && (
        <button
          className="workspace-overlay"
          type="button"
          aria-label="Fechar menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`workspace-sidebar${sidebarOpen ? ' is-open' : ''}`}>
        <div className="workspace-sidebar-top">
          <button className="workspace-brand" type="button" onClick={() => onNavigate('marketplace')}>
            <Logo size={30} />
            <span>ScaleLess</span>
          </button>
          <button className="workspace-close-mobile" type="button" aria-label="Fechar menu" onClick={() => setSidebarOpen(false)}>
            <X size={19} />
          </button>
        </div>

        <div className="workspace-mode-switcher" aria-label="Alternar ambiente">
          <button
            type="button"
            className={`workspace-mode-option${mode === 'user' ? ' is-selected' : ''}`}
            onClick={() => switchMode('user')}
          >
            <UserRound size={15} />
            <span>Usuário</span>
            {mode === 'user' && <Check size={14} />}
          </button>
          <button
            type="button"
            className={`workspace-mode-option${mode === 'developer' ? ' is-selected' : ''}`}
            onClick={() => switchMode('developer')}
          >
            <Code2 size={15} />
            <span>Desenvolvedor</span>
            {mode === 'developer' && <Check size={14} />}
          </button>
        </div>

        <div className="workspace-nav-section">
          <span className="workspace-nav-label">{mode === 'user' ? 'WORKSPACE' : 'DEVELOPER STUDIO'}</span>
          <nav aria-label="Navegação principal">{renderNavigation()}</nav>
        </div>

        <div className="workspace-sidebar-bottom">
          <button
            type="button"
            className={`workspace-settings-link${activePage === 'settings' ? ' is-active' : ''}`}
            onClick={() => selectPage('settings')}
          >
            <Settings size={17} strokeWidth={1.8} />
            <span>Configurações</span>
          </button>
          <div className="workspace-user">
            <span className="workspace-avatar">{initials}</span>
            <span className="workspace-user-copy">
              <strong>{displayName}</strong>
              <small>{user.email}</small>
            </span>
            <button type="button" className="workspace-user-logout" onClick={onLogout} aria-label="Sair da conta" title="Sair da conta">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <main className="workspace-main">
        <header className="workspace-topbar">
          <div className="workspace-topbar-left">
            <button className="workspace-mobile-menu" type="button" aria-label="Abrir menu" onClick={() => setSidebarOpen(true)}>
              <Menu size={19} />
            </button>
            <div className="workspace-context">
              <span className="workspace-context-mark" />
              <span>{mode === 'user' ? 'Área do usuário' : 'Developer Studio'}</span>
              <ChevronRight size={14} />
              <strong>{pageTitles[activePage]}</strong>
            </div>
          </div>
          <div className="workspace-topbar-actions">
            <button className="workspace-icon-button" type="button" onClick={onToggleTheme} aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}>
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button className="workspace-marketplace-button" type="button" onClick={() => onNavigate('marketplace')}>
              <ShoppingBag size={15} />
              <span>Explorar catálogo</span>
              <ExternalLink size={12} />
            </button>
          </div>
        </header>

        <div className="workspace-content">
          {activePage === 'overview' && (
            <>
              <PageHeader
                title="Visão geral"
                description="Acesse sua biblioteca e encontre agentes para suas tarefas."
                action={(
                  <button className="workspace-primary-button" type="button" onClick={() => onNavigate('marketplace')}>
                    Explorar agentes <ArrowRight size={16} />
                  </button>
                )}
              />
              <section className="workspace-overview-panel">
                <div className="workspace-overview-copy">
                  <span className="workspace-overview-label">SUA BIBLIOTECA</span>
                  <h2>Seus agentes ficam aqui.</h2>
                  <p>Quando você adicionar um agente pelo catálogo, poderá acessá-lo e utilizá-lo diretamente nesta área.</p>
                  <button className="workspace-primary-button" type="button" onClick={() => onNavigate('marketplace')}>
                    Encontrar meu primeiro agente <ArrowRight size={16} />
                  </button>
                </div>
                <div className="workspace-overview-aside">
                  <span className="workspace-overview-aside-icon"><Bot size={23} strokeWidth={1.6} /></span>
                  <strong>Nenhum agente adicionado</strong>
                  <span> sua biblioteca está vazia no momento.</span>
                </div>
              </section>
              <div className="workspace-flow-hint">
                <span>Como começar</span>
                <p><strong>Explore o catálogo</strong><ArrowRight size={13} /><strong>Adicione um agente</strong><ArrowRight size={13} /><strong>Comece a utilizar</strong></p>
              </div>
            </>
          )}

          {activePage === 'agents' && (
            <section className="workspace-page-panel">
              <PageHeader
                title="Meus agentes"
                description="Agentes que você adicionou ou comprou no catálogo."
                action={(
                  <button className="workspace-primary-button" type="button" onClick={() => onNavigate('marketplace')}>
                    Explorar catálogo <ArrowRight size={16} />
                  </button>
                )}
              />
              <EmptyState
                icon={Bot}
                title="Sua biblioteca está vazia"
                description="Os agentes adicionados à sua conta aparecerão aqui. Você poderá abrir cada um para começar a utilizá-lo."
                action={(
                  <button className="workspace-secondary-button" type="button" onClick={() => onNavigate('marketplace')}>
                    Ver catálogo <ArrowRight size={15} />
                  </button>
                )}
              />
            </section>
          )}

          {activePage === 'integrations' && (
            <section className="workspace-page-panel">
              <PageHeader title="Integrações" description="Conexões utilizadas pelos agentes da sua conta." />
              <EmptyState
                icon={Plug}
                title="Nenhuma integração conectada"
                description="Quando houver integrações disponíveis para os agentes que você utiliza, elas serão listadas nesta página."
              />
            </section>
          )}

          {activePage === 'billing' && (
            <section className="workspace-page-panel">
              <PageHeader title="Pagamentos" description="Acompanhe compras, cobranças e informações financeiras da sua conta." />
              <EmptyState
                icon={CreditCard}
                title="Pagamentos ainda não estão disponíveis"
                description="O gerenciamento de compras, métodos de pagamento e recibos será apresentado aqui quando o serviço financeiro estiver integrado à ScaleLess."
                note="Nenhuma cobrança ou assinatura é exibida nesta versão."
              />
            </section>
          )}

          {activePage === 'dev-overview' && (
            <>
              <PageHeader
                title="Developer Studio"
                description="Publique seus agentes e acompanhe o processo de avaliação."
                action={(
                  <button className="workspace-primary-button" type="button" onClick={() => selectPage('publish')}>
                    <PackagePlus size={16} /> Publicar agente
                  </button>
                )}
              />
              <section className="workspace-overview-panel developer">
                <div className="workspace-overview-copy">
                  <span className="workspace-overview-label">SEU PORTFÓLIO</span>
                  <h2>Comece enviando seu primeiro agente.</h2>
                  <p>Apresente sua solução. Após a submissão, ela passa por análise técnica e de segurança antes de ser disponibilizada no catálogo.</p>
                  <button className="workspace-primary-button" type="button" onClick={() => selectPage('publish')}>
                    Cadastrar agente <ArrowRight size={16} />
                  </button>
                </div>
                <div className="workspace-overview-aside">
                  <span className="workspace-overview-aside-icon"><Boxes size={23} strokeWidth={1.6} /></span>
                  <strong>Nenhum agente enviado</strong>
                  <span> seu portfólio ainda não possui submissões.</span>
                </div>
              </section>
              <div className="workspace-review-flow">
                <span className="workspace-review-flow-title">Processo de publicação</span>
                <div><span>01</span><p><strong>Submissão</strong><small>Envio das informações e do código.</small></p></div>
                <ArrowRight size={15} />
                <div><span>02</span><p><strong>Análise</strong><small>Avaliação técnica e de segurança.</small></p></div>
                <ArrowRight size={15} />
                <div><span>03</span><p><strong>Disponibilização</strong><small>Publicação após aprovação.</small></p></div>
              </div>
            </>
          )}

          {activePage === 'dev-agents' && (
            <section className="workspace-page-panel">
              <PageHeader
                title="Meus agentes"
                description="Gerencie as soluções que você enviou para a ScaleLess."
                action={(
                  <button className="workspace-primary-button" type="button" onClick={() => selectPage('publish')}>
                    <Plus size={16} /> Publicar agente
                  </button>
                )}
              />
              <EmptyState
                icon={Boxes}
                title="Você ainda não enviou agentes"
                description="As suas submissões aparecerão aqui com o respectivo status de análise, versão e disponibilidade no catálogo."
                action={(
                  <button className="workspace-secondary-button" type="button" onClick={() => selectPage('publish')}>
                    Iniciar publicação <ArrowRight size={15} />
                  </button>
                )}
              />
            </section>
          )}

          {activePage === 'publish' && (
            <section className="workspace-page-panel workspace-publish-page">
              <PageHeader
                title="Publicar agente"
                description="Informe os dados da solução que deseja submeter para avaliação."
              />
              <div className="workspace-publish-availability">
                <ShieldCheck size={17} />
                <p><strong>Fluxo de publicação em preparação.</strong> O formulário ainda não está conectado ao serviço de submissão. O envio será habilitado após a integração do backend.</p>
              </div>
              <form className="workspace-publish-form" onSubmit={(event) => event.preventDefault()}>
                <div className="workspace-form-section">
                  <div className="workspace-form-section-heading">
                    <span>01</span>
                    <div><h2>Informações gerais</h2><p>Apresente a finalidade e o público da sua solução.</p></div>
                  </div>
                  <div className="workspace-form-grid">
                    <label className="workspace-field">
                      <span>Nome do agente</span>
                      <input value={agentName} onChange={(event) => setAgentName(event.target.value)} placeholder="Nome da solução" required />
                    </label>
                    <label className="workspace-field">
                      <span>Categoria</span>
                      <select value={agentCategory} onChange={(event) => setAgentCategory(event.target.value)} required>
                        <option value="">Selecione uma categoria</option>
                        <option>Produtividade</option>
                        <option>Marketing</option>
                        <option>Atendimento</option>
                        <option>Finanças</option>
                        <option>Dados e análise</option>
                        <option>Desenvolvimento</option>
                        <option>Operações</option>
                        <option>Outra</option>
                      </select>
                    </label>
                    <label className="workspace-field full">
                      <span>Descrição</span>
                      <textarea value={agentDescription} onChange={(event) => setAgentDescription(event.target.value)} placeholder="Qual problema o agente resolve? Como ele funciona e para quem foi desenvolvido?" rows={5} required />
                    </label>
                  </div>
                </div>
                <div className="workspace-form-section">
                  <div className="workspace-form-section-heading">
                    <span>02</span>
                    <div><h2>Implementação</h2><p>Detalhes técnicos para a avaliação da equipe.</p></div>
                  </div>
                  <div className="workspace-form-grid">
                    <label className="workspace-field">
                      <span>Repositório ou pacote de código</span>
                      <input value={agentRepository} onChange={(event) => setAgentRepository(event.target.value)} placeholder="https://github.com/usuario/repositorio" />
                    </label>
                    <label className="workspace-field">
                      <span>Framework ou tecnologia</span>
                      <input value={agentFramework} onChange={(event) => setAgentFramework(event.target.value)} placeholder="Ex.: Python, Node.js" />
                    </label>
                  </div>
                  <div className="workspace-form-file-note"><FileCode2 size={17} /><span>O envio de arquivos e documentação será incluído na etapa de integração do serviço.</span></div>
                </div>
                <div className="workspace-publish-footer">
                  <p>O código enviado deverá estar sob sua responsabilidade e não poderá conter credenciais expostas.</p>
                  <button className="workspace-primary-button" type="button" disabled>
                    Envio indisponível <LockKeyhole size={14} />
                  </button>
                </div>
              </form>
            </section>
          )}

          {activePage === 'sales' && (
            <section className="workspace-page-panel">
              <PageHeader title="Vendas" description="Acompanhe as vendas e os resultados dos agentes publicados." />
              <EmptyState
                icon={Wallet}
                title="Ainda não há dados de vendas"
                description="As informações de vendas, receita e repasses serão exibidas depois que os agentes forem publicados e o serviço financeiro estiver integrado."
              />
            </section>
          )}

          {activePage === 'settings' && (
            <section className="workspace-page-panel workspace-settings-page">
              <PageHeader title="Configurações" description="Gerencie as informações e preferências da sua conta." />
              <div className="workspace-settings-layout">
                <nav className="workspace-settings-nav" aria-label="Seções de configurações">
                  <button className={settingsSection === 'profile' ? 'is-active' : ''} type="button" onClick={() => setSettingsSection('profile')}><UserRound size={16} /> Perfil</button>
                  <button className={settingsSection === 'security' ? 'is-active' : ''} type="button" onClick={() => setSettingsSection('security')}><LockKeyhole size={16} /> Segurança</button>
                  <button className={settingsSection === 'notifications' ? 'is-active' : ''} type="button" onClick={() => setSettingsSection('notifications')}><Activity size={16} /> Notificações</button>
                  <button className={settingsSection === 'preferences' ? 'is-active' : ''} type="button" onClick={() => setSettingsSection('preferences')}><Settings size={16} /> Preferências</button>
                </nav>
                <div className="workspace-settings-detail">
                  {settingsSection === 'profile' && (
                    <>
                      <div className="workspace-settings-detail-heading"><h2>Perfil</h2><p>Informações associadas à sua conta ScaleLess.</p></div>
                      <div className="workspace-profile-block"><span className="workspace-avatar large">{initials}</span><div><strong>{displayName}</strong><p>{user.email}</p></div></div>
                      <div className="workspace-settings-field"><span>Nome de exibição</span><input value={displayName} readOnly /></div>
                      <div className="workspace-settings-field"><span>E-mail</span><input value={user.email} readOnly /></div>
                      <p className="workspace-settings-footnote">A edição dos dados do perfil ainda não está disponível.</p>
                    </>
                  )}
                  {settingsSection === 'security' && (
                    <>
                      <div className="workspace-settings-detail-heading"><h2>Segurança</h2><p>Controles de acesso e proteção da conta.</p></div>
                      <div className="workspace-settings-option"><div><strong>Senha</strong><p>A alteração de senha será disponibilizada nesta área.</p></div><span className="workspace-feature-status">Indisponível</span></div>
                      <div className="workspace-settings-option"><div><strong>Autenticação em duas etapas</strong><p>Uma camada adicional de proteção para sua conta.</p></div><span className="workspace-feature-status">Indisponível</span></div>
                      <div className="workspace-settings-option"><div><strong>Sessões ativas</strong><p>Visualização dos dispositivos conectados.</p></div><span className="workspace-feature-status">Indisponível</span></div>
                    </>
                  )}
                  {settingsSection === 'notifications' && (
                    <>
                      <div className="workspace-settings-detail-heading"><h2>Notificações</h2><p>Preferências de comunicação da plataforma.</p></div>
                      <div className="workspace-settings-option"><div><strong>Atualizações de agentes</strong><p>Novas versões e alterações nos agentes da sua biblioteca.</p></div><span className="workspace-feature-status">Indisponível</span></div>
                      <div className="workspace-settings-option"><div><strong>Compras e pagamentos</strong><p>Confirmações e atualizações de cobrança.</p></div><span className="workspace-feature-status">Indisponível</span></div>
                      <div className="workspace-settings-option"><div><strong>Comunicados da ScaleLess</strong><p>Informações e novidades sobre a plataforma.</p></div><span className="workspace-feature-status">Indisponível</span></div>
                    </>
                  )}
                  {settingsSection === 'preferences' && (
                    <>
                      <div className="workspace-settings-detail-heading"><h2>Preferências</h2><p>Personalize a interface da plataforma.</p></div>
                      <div className="workspace-settings-option"><div><strong>Aparência</strong><p>Escolha entre o tema claro e escuro.</p></div><button className="workspace-secondary-button" type="button" onClick={onToggleTheme}>{theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}{theme === 'dark' ? 'Tema claro' : 'Tema escuro'}</button></div>
                      <div className="workspace-settings-option"><div><strong>Idioma</strong><p>Idioma atual da interface.</p></div><span className="workspace-feature-status">Português (Brasil)</span></div>
                    </>
                  )}
                  <div className="workspace-settings-bottom"><span>Precisa encerrar sua sessão?</span><button type="button" onClick={onLogout}>Sair da conta <ArrowRight size={14} /></button></div>
                </div>
              </div>
            </section>
          )}

          <footer className="workspace-footer"><span>© {new Date().getFullYear()} ScaleLess</span></footer>
        </div>
      </main>
    </div>
  )
}

