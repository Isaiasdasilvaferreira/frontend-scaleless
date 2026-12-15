import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import {
  Activity,
  AlertCircle,
  ArrowRight,
  BarChart3,
  Bot,
  Boxes,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  Code2,
  CreditCard,
  ExternalLink,
  ImagePlus,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Menu,
  Moon,
  PackagePlus,
  Plus,
  Plug,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sun,
  Trash2,
  UserRound,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react'
import Logo from '../logo/logo'
import Robot from '../robot/robot'
import { api, type AgentRecord, type CreateAgentPayload } from '../../services/api.js'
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
type SalesTab = 'transactions' | 'payouts'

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
  { id: 'agents', label: 'Minha biblioteca', icon: Bot },
  { id: 'billing', label: 'Compras e pagamentos', icon: ShoppingBag },
  { id: 'integrations', label: 'Integrações', icon: Plug },
]

const developerNavigation: NavItem[] = [
  { id: 'dev-overview', label: 'Visão geral', icon: LayoutDashboard },
  { id: 'dev-agents', label: 'Meus agentes', icon: Boxes },
  { id: 'publish', label: 'Publicar agente', icon: PackagePlus },
  { id: 'sales', label: 'Vendas e clientes', icon: CircleDollarSign },
]

const pageTitles: Record<WorkspacePage, string> = {
  overview: 'Visão geral',
  agents: 'Minha biblioteca',
  integrations: 'Integrações',
  billing: 'Compras e pagamentos',
  settings: 'Configurações',
  'dev-overview': 'Visão geral',
  'dev-agents': 'Meus agentes',
  publish: 'Publicar agente',
  sales: 'Vendas e clientes',
}

function getInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('') || 'U'
}

function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="workspace-page-heading">
      <div>
        {eyebrow && <span className="workspace-eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action && <div className="workspace-page-heading-action">{action}</div>}
    </div>
  )
}

function MetricCard({
  icon: Icon,
  label,
  detail,
}: {
  icon: LucideIcon
  label: string
  detail: string
}) {
  return (
    <article className="workspace-metric-card">
      <div className="workspace-metric-top">
        <span>{label}</span>
        <Icon size={17} strokeWidth={1.7} />
      </div>
      <strong>—</strong>
      <p>{detail}</p>
    </article>
  )
}

function EmptyTable({
  icon: Icon,
  title,
  description,
  colSpan,
  action,
}: {
  icon: LucideIcon
  title: string
  description: string
  colSpan: number
  action?: ReactNode
}) {
  return (
    <tr>
      <td colSpan={colSpan}>
        <div className="workspace-table-empty">
          <span className="workspace-table-empty-icon"><Icon size={19} strokeWidth={1.7} /></span>
          <strong>{title}</strong>
          <p>{description}</p>
          {action}
        </div>
      </td>
    </tr>
  )
}

function SectionHeading({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="workspace-section-heading">
      <div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  )
}


function RepeatableFields({
  title,
  values,
  onChange,
  maxItems,
  placeholder,
  minItems = 1,
  hint,
}: {
  title: string
  values: string[]
  onChange: (values: string[]) => void
  maxItems?: number
  placeholder: string
  minItems?: number
  hint?: string
}) {
  return (
    <div className="workspace-repeatable-field">
      <div className="workspace-repeatable-heading">
        <div>
          <strong>{title}</strong>
          {hint && <small>{hint}</small>}
        </div>
        {maxItems !== undefined && <small>{values.length}/{maxItems}</small>}
      </div>
      <div className="workspace-repeatable-list">
        {values.map((value, index) => (
          <div className="workspace-repeatable-row" key={`${title}-${index}`}>
            <span>{index + 1}</span>
            <input
              value={value}
              onChange={(event) => onChange(values.map((item, itemIndex) => itemIndex === index ? event.target.value : item))}
              placeholder={placeholder}
              required={index < minItems}
              maxLength={180}
            />
            {values.length > minItems && (
              <button type="button" aria-label={`Remover item ${index + 1} de ${title}`} onClick={() => onChange(values.filter((_, itemIndex) => itemIndex !== index))}>
                <Trash2 size={15} />
              </button>
            )}
          </div>
        ))}
      </div>
      {(maxItems === undefined || values.length < maxItems) && (
        <button className="workspace-add-field-button" type="button" onClick={() => onChange([...values, ''])}>
          <Plus size={14} /> Adicionar item
        </button>
      )}
    </div>
  )
}

function getAgentStatusLabel(status: AgentRecord['status']) {
  if (status === 'published') return 'Publicado'
  if (status === 'rejected') return 'Não aprovado'
  if (status === 'changes_requested') return 'Ajustes solicitados'
  return 'Em análise'
}

function getAgentStatusClass(status: AgentRecord['status']) {
  if (status === 'published') return 'published'
  if (status === 'rejected') return 'rejected'
  if (status === 'changes_requested') return 'revision'
  return 'review'
}

export default function Workspace({ user, theme, onToggleTheme, onNavigate, onLogout }: Props) {
  const [mode, setMode] = useState<WorkspaceMode>('user')
  const [activePage, setActivePage] = useState<WorkspacePage>('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [settingsSection, setSettingsSection] = useState<SettingsSection>('profile')
  const [agentName, setAgentName] = useState('')
  const [agentCategory, setAgentCategory] = useState('')
  const [agentDescription, setAgentDescription] = useState('')
  const [agentSummary, setAgentSummary] = useState('')
  const [agentImage, setAgentImage] = useState<File | null>(null)
  const [agentImagePreview, setAgentImagePreview] = useState('')
  const [agentAvailability, setAgentAvailability] = useState<'free' | 'paid'>('free')
  const [agentPrice, setAgentPrice] = useState('')
  const [agentCapabilities, setAgentCapabilities] = useState<string[]>([''])
  const [agentUseCases, setAgentUseCases] = useState<string[]>([''])
  const [agentInputs, setAgentInputs] = useState<string[]>([''])
  const [agentOutputs, setAgentOutputs] = useState<string[]>([''])
  const [agentModel, setAgentModel] = useState('')
  const [agentUsageLevel, setAgentUsageLevel] = useState<'beginner' | 'moderate' | 'advanced' | ''>('')
  const [agentUpdateInfo, setAgentUpdateInfo] = useState('')
  const [agentIntegrations, setAgentIntegrations] = useState<string[]>([])
  const [isPublishingAgent, setIsPublishingAgent] = useState(false)
  const [publishError, setPublishError] = useState('')
  const [publishSuccess, setPublishSuccess] = useState('')
  const [ownedAgents, setOwnedAgents] = useState<AgentRecord[]>([])
  const [isLoadingAgents, setIsLoadingAgents] = useState(false)
  const [agentListError, setAgentListError] = useState('')
  const [agentStatusFilter, setAgentStatusFilter] = useState('all')
  const [agentSearch, setAgentSearch] = useState('')
  const [salesTab, setSalesTab] = useState<SalesTab>('transactions')
  const [salesPeriod, setSalesPeriod] = useState('30')
  const [salesStatus, setSalesStatus] = useState('all')
  const [salesSearch, setSalesSearch] = useState('')
  const displayName = user.displayName?.trim() || user.email.split('@')[0] || 'Usuário'
  const firstName = displayName.split(/\s+/)[0]
  const initials = useMemo(() => getInitials(displayName), [displayName])

  useEffect(() => {
    if (!agentImagePreview) return
    return () => URL.revokeObjectURL(agentImagePreview)
  }, [agentImagePreview])

  useEffect(() => {
    if (mode !== 'developer' || activePage !== 'dev-agents') return

    let cancelled = false
    setIsLoadingAgents(true)
    setAgentListError('')

    api.agents.mine()
      .then((result) => {
        if (!cancelled) setOwnedAgents(result.data.agents)
      })
      .catch((error: Error) => {
        if (!cancelled) setAgentListError(error.message)
      })
      .finally(() => {
        if (!cancelled) setIsLoadingAgents(false)
      })

    return () => {
      cancelled = true
    }
  }, [mode, activePage])

  const visibleOwnedAgents = useMemo(() => ownedAgents.filter((agent) => {
    const matchesSearch = agent.name.toLowerCase().includes(agentSearch.trim().toLowerCase())
    const matchesStatus = agentStatusFilter === 'all'
      || (agentStatusFilter === 'published' && agent.status === 'published')
      || (agentStatusFilter === 'review' && agent.status === 'pending_review')
      || (agentStatusFilter === 'revision' && agent.status === 'changes_requested')
      || (agentStatusFilter === 'rejected' && agent.status === 'rejected')
    return matchesSearch && matchesStatus
  }), [ownedAgents, agentSearch, agentStatusFilter])

  const handleAgentImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    setPublishError('')

    if (!file) {
      setAgentImage(null)
      setAgentImagePreview('')
      return
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setPublishError('Utilize uma imagem PNG, JPG ou WEBP.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setPublishError('A imagem deve ter no máximo 5 MB.')
      event.target.value = ''
      return
    }

    setAgentImage(file)
    setAgentImagePreview(URL.createObjectURL(file))
  }

  const handlePublishAgent = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPublishError('')
    setPublishSuccess('')

    const cleanList = (items: string[]) => items.map((item) => item.trim()).filter(Boolean)
    const capabilities = cleanList(agentCapabilities)
    const useCases = cleanList(agentUseCases)
    const inputs = cleanList(agentInputs)
    const outputs = cleanList(agentOutputs)
    const integrations = cleanList(agentIntegrations)

    if (capabilities.length < 1 || capabilities.length > 4 || useCases.length < 1 || useCases.length > 3 || inputs.length < 1 || inputs.length > 3 || outputs.length < 1 || outputs.length > 3) {
      setPublishError('Preencha os tópicos obrigatórios respeitando os limites indicados em cada seção.')
      return
    }

    const payload: CreateAgentPayload = {
      name: agentName.trim(),
      description: agentDescription.trim(),
      category: agentCategory,
      summary: agentSummary.trim(),
      availability: agentAvailability,
      price: agentAvailability === 'paid' ? Number(agentPrice) : null,
      capabilities,
      useCases,
      inputs,
      outputs,
      model: agentModel.trim(),
      usageLevel: agentUsageLevel as CreateAgentPayload['usageLevel'],
      updateInfo: agentUpdateInfo.trim(),
      integrations,
      image: agentImage
    }

    setIsPublishingAgent(true)

    try {
      const result = await api.agents.create(payload)
      setPublishSuccess(result.message || 'Agente enviado para análise.')
      setAgentName('')
      setAgentCategory('')
      setAgentDescription('')
      setAgentSummary('')
      setAgentImage(null)
      setAgentImagePreview('')
      setAgentAvailability('free')
      setAgentPrice('')
      setAgentCapabilities([''])
      setAgentUseCases([''])
      setAgentInputs([''])
      setAgentOutputs([''])
      setAgentModel('')
      setAgentUsageLevel('')
      setAgentUpdateInfo('')
      setAgentIntegrations([])
      selectPage('dev-agents')
    } catch (error) {
      setPublishError(error instanceof Error ? error.message : 'Não foi possível enviar o agente.')
    } finally {
      setIsPublishingAgent(false)
    }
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

  const navigation = mode === 'user' ? userNavigation : developerNavigation

  const renderNavigation = () => navigation.map(({ id, label, icon: Icon }) => (
    <button
      key={id}
      type="button"
      className={`workspace-nav-link${activePage === id ? ' is-active' : ''}`}
      onClick={() => selectPage(id)}
      aria-current={activePage === id ? 'page' : undefined}
    >
      <Icon size={18} strokeWidth={1.8} />
      <span>{label}</span>
      {activePage === id && <ChevronRight className="workspace-nav-chevron" size={15} />}
    </button>
  ))

  return (
    <div className={`workspace-shell workspace-${theme}`} data-workspace-mode={mode}>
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
            <Logo size={31} />
            <span>ScaleLess</span>
          </button>
          <button className="workspace-close-mobile" type="button" aria-label="Fechar menu" onClick={() => setSidebarOpen(false)}>
            <X size={19} />
          </button>
        </div>

        <div className="workspace-environment-switcher">
          <span className="workspace-sidebar-caption">SEU AMBIENTE</span>
          <button
            type="button"
            className={`workspace-environment-option${mode === 'user' ? ' is-selected' : ''}`}
            onClick={() => switchMode('user')}
            aria-pressed={mode === 'user'}
          >
            <span className="workspace-environment-icon"><UserRound size={18} /></span>
            <span className="workspace-environment-copy">
              <strong>Área do usuário</strong>
              <small>Encontre e utilize agentes</small>
            </span>
            {mode === 'user' && <Check size={16} className="workspace-environment-check" />}
          </button>
          <button
            type="button"
            className={`workspace-environment-option${mode === 'developer' ? ' is-selected' : ''}`}
            onClick={() => switchMode('developer')}
            aria-pressed={mode === 'developer'}
          >
            <span className="workspace-environment-icon"><Code2 size={18} /></span>
            <span className="workspace-environment-copy">
              <strong>Developer Studio</strong>
              <small>Publique e acompanhe resultados</small>
            </span>
            {mode === 'developer' && <Check size={16} className="workspace-environment-check" />}
          </button>
        </div>

        <div className="workspace-nav-section">
          <span className="workspace-sidebar-caption">{mode === 'user' ? 'ESPAÇO PESSOAL' : 'GESTÃO DO DESENVOLVEDOR'}</span>
          <nav aria-label={mode === 'user' ? 'Navegação da área do usuário' : 'Navegação do Developer Studio'}>{renderNavigation()}</nav>
        </div>

        <div className="workspace-sidebar-bottom">
          <button
            type="button"
            className={`workspace-settings-link${activePage === 'settings' ? ' is-active' : ''}`}
            onClick={() => selectPage('settings')}
          >
            <Settings size={18} strokeWidth={1.8} />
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
              <Menu size={20} />
            </button>
            <div className="workspace-breadcrumb">
              <span>{mode === 'user' ? 'Área do usuário' : 'Developer Studio'}</span>
              <ChevronRight size={15} />
              <strong>{pageTitles[activePage]}</strong>
            </div>
          </div>
          <div className="workspace-topbar-actions">
            <button className="workspace-icon-button" type="button" onClick={onToggleTheme} aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="workspace-marketplace-button" type="button" onClick={() => onNavigate('marketplace')}>
              <ShoppingBag size={16} />
              <span>{mode === 'user' ? 'Explorar catálogo' : 'Ver catálogo'}</span>
              <ExternalLink size={13} />
            </button>
          </div>
        </header>

        <div className="workspace-content">
          {activePage === 'overview' && (
            <>
              <PageHeader
                eyebrow="ÁREA DO USUÁRIO"
                title={`Olá, ${firstName}`}
                description="Acesse seus agentes, acompanhe suas compras e gerencie suas conexões."
                action={(
                  <button className="workspace-primary-button" type="button" onClick={() => onNavigate('marketplace')}>
                    Explorar agentes <ArrowRight size={16} />
                  </button>
                )}
              />
              <div className="workspace-user-home-grid">
                <section className="workspace-panel workspace-library-panel">
                  <SectionHeading
                    title="Minha biblioteca"
                    description="Agentes disponíveis para você utilizar."
                    action={<button className="workspace-text-button" type="button" onClick={() => selectPage('agents')}>Ver biblioteca <ArrowRight size={14} /></button>}
                  />
                  <div className="workspace-library-empty">
                    <span className="workspace-library-empty-icon"><Bot size={23} strokeWidth={1.6} /></span>
                    <div>
                      <strong>Sua biblioteca ainda está vazia</strong>
                      <p>Adicione agentes gratuitos ou compre soluções no catálogo para começar a utilizá-las.</p>
                    </div>
                    <button className="workspace-secondary-button" type="button" onClick={() => onNavigate('marketplace')}>Encontrar agentes <ArrowRight size={15} /></button>
                  </div>
                </section>
                <section className="workspace-panel workspace-shortcuts-panel">
                  <SectionHeading title="Acesso rápido" description="Outras áreas da sua conta." />
                  <button className="workspace-shortcut" type="button" onClick={() => selectPage('billing')}>
                    <span><ShoppingBag size={17} /></span>
                    <span><strong>Compras e pagamentos</strong><small>Pedidos, cobranças e recibos</small></span>
                    <ChevronRight size={16} />
                  </button>
                  <button className="workspace-shortcut" type="button" onClick={() => selectPage('integrations')}>
                    <span><Plug size={17} /></span>
                    <span><strong>Integrações</strong><small>Conexões dos seus agentes</small></span>
                    <ChevronRight size={16} />
                  </button>
                </section>
              </div>
            </>
          )}

          {activePage === 'agents' && (
            <section className="workspace-panel workspace-page-panel">
              <PageHeader
                eyebrow="ÁREA DO USUÁRIO"
                title="Minha biblioteca"
                description="Gerencie os agentes gratuitos e pagos associados à sua conta."
                action={<button className="workspace-primary-button" type="button" onClick={() => onNavigate('marketplace')}>Explorar catálogo <ArrowRight size={16} /></button>}
              />
              <div className="workspace-table-wrap">
                <table className="workspace-table">
                  <thead><tr><th>Agente</th><th>Tipo de acesso</th><th>Adicionado em</th><th>Último acesso</th><th>Status</th><th /></tr></thead>
                  <tbody>
                    <EmptyTable icon={Bot} title="Nenhum agente na biblioteca" description="Quando você adicionar ou comprar um agente, ele aparecerá nesta lista." colSpan={6} action={<button className="workspace-secondary-button" type="button" onClick={() => onNavigate('marketplace')}>Ir para o catálogo <ArrowRight size={14} /></button>} />
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activePage === 'integrations' && (
            <section className="workspace-panel workspace-page-panel">
              <PageHeader eyebrow="ÁREA DO USUÁRIO" title="Integrações" description="Gerencie serviços externos conectados aos agentes que você utiliza." />
              <div className="workspace-table-wrap">
                <table className="workspace-table">
                  <thead><tr><th>Integração</th><th>Agente associado</th><th>Conectada em</th><th>Última atividade</th><th>Status</th></tr></thead>
                  <tbody><EmptyTable icon={Plug} title="Nenhuma integração conectada" description="As conexões configuradas pelos seus agentes serão organizadas nesta área." colSpan={5} /></tbody>
                </table>
              </div>
            </section>
          )}

          {activePage === 'billing' && (
            <section className="workspace-panel workspace-page-panel">
              <PageHeader eyebrow="ÁREA DO USUÁRIO" title="Compras e pagamentos" description="Consulte seus pedidos, pagamentos e comprovantes em um só lugar." />
              <div className="workspace-inline-notice"><CreditCard size={17} /><p>O histórico de compras será preenchido quando o serviço de pagamentos estiver conectado à plataforma.</p></div>
              <div className="workspace-table-wrap">
                <table className="workspace-table">
                  <thead><tr><th>Pedido</th><th>Agente</th><th>Data da compra</th><th>Forma de pagamento</th><th>Valor</th><th>Status</th></tr></thead>
                  <tbody><EmptyTable icon={ShoppingBag} title="Nenhuma compra registrada" description="Quando você adquirir um agente, os detalhes do pedido e o status do pagamento aparecerão aqui." colSpan={6} action={<button className="workspace-secondary-button" type="button" onClick={() => onNavigate('marketplace')}>Explorar catálogo <ArrowRight size={14} /></button>} /></tbody>
                </table>
              </div>
            </section>
          )}

          {activePage === 'dev-overview' && (
            <>
              <PageHeader
                eyebrow="DEVELOPER STUDIO"
                title="Visão geral"
                description="Acompanhe o desempenho comercial e a operação dos seus agentes publicados."
                action={<button className="workspace-primary-button" type="button" onClick={() => selectPage('publish')}><PackagePlus size={16} /> Publicar agente</button>}
              />
              <div className="workspace-metrics-grid">
                <MetricCard icon={CircleDollarSign} label="Receita bruta" detail="Total gerado pelas vendas" />
                <MetricCard icon={ShoppingBag} label="Vendas realizadas" detail="Pedidos confirmados" />
                <MetricCard icon={Users} label="Compradores" detail="Clientes únicos" />
                <MetricCard icon={Boxes} label="Agentes publicados" detail="Soluções disponíveis no catálogo" />
              </div>
              <div className="workspace-developer-dashboard-grid">
                <section className="workspace-panel workspace-performance-panel">
                  <SectionHeading title="Desempenho de vendas" description="Evolução das vendas e da receita ao longo do tempo." action={<span className="workspace-data-pending">Dados pendentes</span>} />
                  <div className="workspace-chart-empty">
                    <span><BarChart3 size={23} strokeWidth={1.6} /></span>
                    <strong>Seu desempenho aparecerá aqui</strong>
                    <p>O gráfico será atualizado com os dados reais de pedidos e pagamentos.</p>
                  </div>
                </section>
                <section className="workspace-panel workspace-portfolio-panel">
                  <SectionHeading title="Portfólio" description="Situação das suas submissões." action={<button className="workspace-text-button" type="button" onClick={() => selectPage('dev-agents')}>Gerenciar <ArrowRight size={14} /></button>} />
                  <div className="workspace-portfolio-list">
                    <div><span className="workspace-status-dot published" /><span>Publicados</span><strong>—</strong></div>
                    <div><span className="workspace-status-dot review" /><span>Em análise</span><strong>—</strong></div>
                    <div><span className="workspace-status-dot draft" /><span>Rascunhos</span><strong>—</strong></div>
                    <div><span className="workspace-status-dot revision" /><span>Ajustes solicitados</span><strong>—</strong></div>
                  </div>
                </section>
              </div>
              <section className="workspace-panel workspace-recent-sales-panel">
                <SectionHeading title="Vendas recentes" description="Pedidos, compradores e valores das transações." action={<button className="workspace-text-button" type="button" onClick={() => selectPage('sales')}>Ver todas as vendas <ArrowRight size={14} /></button>} />
                <div className="workspace-table-wrap">
                  <table className="workspace-table">
                    <thead><tr><th>Comprador</th><th>Agente</th><th>Data</th><th>Pedido</th><th>Valor</th><th>Status</th></tr></thead>
                    <tbody><EmptyTable icon={Users} title="Nenhuma venda registrada" description="Quando houver compras dos seus agentes, cada transação e seu respectivo comprador serão listados aqui." colSpan={6} /></tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {activePage === 'dev-agents' && (
            <section className="workspace-panel workspace-page-panel">
              <PageHeader
                eyebrow="DEVELOPER STUDIO"
                title="Meus agentes"
                description="Acompanhe suas submissões, disponibilidade e resultado comercial por agente."
                action={<button className="workspace-primary-button" type="button" onClick={() => selectPage('publish')}><Plus size={16} /> Publicar agente</button>}
              />
              {publishSuccess && <div className="workspace-publish-message is-success"><CheckCircle2 size={17} /><span>{publishSuccess}</span></div>}
              <div className="workspace-table-toolbar">
                <label className="workspace-search-field"><Search size={16} /><input value={agentSearch} onChange={(event) => setAgentSearch(event.target.value)} placeholder="Buscar agente" /></label>
                <select aria-label="Filtrar agentes por status" value={agentStatusFilter} onChange={(event) => setAgentStatusFilter(event.target.value)}>
                  <option value="all">Todos os status</option>
                  <option value="published">Publicados</option>
                  <option value="review">Em análise</option>
                  <option value="revision">Ajustes solicitados</option>
                  <option value="rejected">Não aprovados</option>
                </select>
              </div>
              <div className="workspace-table-wrap">
                <table className="workspace-table">
                  <thead><tr><th>Agente</th><th>Status</th><th>Preço</th><th>Vendas</th><th>Receita</th><th>Última atualização</th><th /></tr></thead>
                  <tbody>
                    {agentListError ? (
                      <EmptyTable icon={AlertCircle} title="Não foi possível carregar os agentes" description={agentListError} colSpan={7} />
                    ) : isLoadingAgents ? (
                      <EmptyTable icon={Activity} title="Carregando seus agentes" description="Consultando os registros vinculados à sua conta." colSpan={7} />
                    ) : visibleOwnedAgents.length === 0 ? (
                      <EmptyTable icon={Boxes} title={agentSearch || agentStatusFilter !== 'all' ? 'Nenhum agente encontrado' : 'Você ainda não publicou agentes'} description={agentSearch || agentStatusFilter !== 'all' ? 'Não há agentes que correspondam aos filtros selecionados.' : 'Quando enviar sua primeira solução, ela aparecerá aqui com o andamento da análise.'} colSpan={7} action={<button className="workspace-secondary-button" type="button" onClick={() => selectPage('publish')}>Iniciar publicação <ArrowRight size={14} /></button>} />
                    ) : visibleOwnedAgents.map((agent) => (
                      <tr key={agent.id}>
                        <td><div className="workspace-agent-table-name">{agent.imageUrl ? <img src={agent.imageUrl} alt="" /> : <span><Robot size={27} accent="var(--ws-accent-text)" /></span>}<strong>{agent.name}</strong></div></td>
                        <td><span className={`workspace-agent-status ${getAgentStatusClass(agent.status)}`}>{getAgentStatusLabel(agent.status)}</span></td>
                        <td>{agent.availability === 'free' ? 'Gratuito' : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(agent.price ?? 0)}</td>
                        <td>—</td>
                        <td>—</td>
                        <td>{new Date(agent.updatedAt).toLocaleDateString('pt-BR')}</td>
                        <td><button className="workspace-row-action" type="button" aria-label={`Consultar ${agent.name}`} onClick={() => selectPage('dev-agents')}><ExternalLink size={15} /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activePage === 'publish' && (
            <section className="workspace-panel workspace-page-panel workspace-publish-page">
              <PageHeader
                eyebrow="DEVELOPER STUDIO"
                title="Publicar agente"
                description="Apresente sua solução. Depois do envio, ela passa por uma análise antes de entrar no catálogo."
              />
              <div className="workspace-publication-steps">
                <div className="is-current"><span>1</span><div><strong>Cadastro</strong><small>Informações do agente</small></div></div>
                <i />
                <div><span>2</span><div><strong>Análise</strong><small>Revisão da equipe</small></div></div>
                <i />
                <div><span>3</span><div><strong>Catálogo</strong><small>Disponibilização</small></div></div>
              </div>
              <div className="workspace-inline-notice"><ShieldCheck size={17} /><p>O envio cria uma submissão em análise. O agente só ficará visível no catálogo depois da aprovação da equipe ScaleLess.</p></div>
              {publishError && <div className="workspace-publish-message is-error"><AlertCircle size={17} /><span>{publishError}</span></div>}
              <form className="workspace-publish-form" onSubmit={handlePublishAgent}>
                <div className="workspace-form-section">
                  <div className="workspace-form-section-heading"><span>01</span><div><h2>Informações do agente</h2><p>Defina como a solução será apresentada no catálogo.</p></div></div>
                  <div className="workspace-form-grid">
                    <label className="workspace-field"><span>Nome do agente</span><input value={agentName} onChange={(event) => setAgentName(event.target.value)} placeholder="Ex.: Research Assistant" maxLength={80} required /></label>
                    <label className="workspace-field"><span>Categoria</span><select value={agentCategory} onChange={(event) => setAgentCategory(event.target.value)} required><option value="">Selecione uma categoria</option><option>Produtividade</option><option>Marketing</option><option>Atendimento</option><option>Finanças</option><option>Dados e análise</option><option>Desenvolvimento</option><option>Operações</option><option>Design</option><option>Educação</option><option>Outra</option></select></label>
                    <label className="workspace-field full"><span>Descrição</span><textarea value={agentDescription} onChange={(event) => setAgentDescription(event.target.value)} placeholder="Explique o propósito, o funcionamento e o problema que o agente resolve." rows={4} maxLength={5000} required /></label>
                    <label className="workspace-field full"><span>Mini resumo</span><input value={agentSummary} onChange={(event) => setAgentSummary(event.target.value)} placeholder="Uma frase curta para apresentar o agente no catálogo." maxLength={300} required /><small className="workspace-field-hint">Máximo de 300 caracteres.</small></label>
                    <div className="workspace-agent-image-field">
                      <span className="workspace-agent-image-label">Foto do agente <small>Opcional · PNG, JPG ou WEBP · até 5 MB</small></span>
                      <div className="workspace-agent-image-control">
                        <div className="workspace-agent-image-preview">{agentImagePreview ? <img src={agentImagePreview} alt="Prévia do agente" /> : <Robot size={65} accent="var(--ws-accent-text)" />}</div>
                        <div className="workspace-agent-image-actions">
                          <label className="workspace-secondary-button workspace-image-select-button"><ImagePlus size={15} /> Escolher imagem<input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleAgentImageChange} /></label>
                          {agentImage && <button className="workspace-text-button" type="button" onClick={() => { setAgentImage(null); setAgentImagePreview('') }}>Remover imagem</button>}
                          <small>Sem imagem, o agente usará o robô padrão da ScaleLess.</small>
                        </div>
                      </div>
                    </div>
                    <label className="workspace-field"><span>Disponibilidade</span><select value={agentAvailability} onChange={(event) => { const value = event.target.value as 'free' | 'paid'; setAgentAvailability(value); if (value === 'free') setAgentPrice('') }}><option value="free">Gratuito</option><option value="paid">Pago</option></select></label>
                    {agentAvailability === 'paid' && <label className="workspace-field"><span>Preço (BRL)</span><input type="number" inputMode="decimal" min="0.01" max="1000000" step="0.01" value={agentPrice} onChange={(event) => setAgentPrice(event.target.value)} placeholder="29,90" required /><small className="workspace-field-hint">O preço será salvo em reais.</small></label>}
                  </div>
                </div>

                <div className="workspace-form-section">
                  <div className="workspace-form-section-heading"><span>02</span><div><h2>Recursos e utilização</h2><p>Mostre com clareza o que o agente faz e como as pessoas podem utilizá-lo.</p></div></div>
                  <div className="workspace-form-repeatable-grid">
                    <RepeatableFields title="O que você pode fazer" values={agentCapabilities} onChange={setAgentCapabilities} maxItems={4} placeholder="Ex.: Gerar relatórios a partir de planilhas" hint="Até 4 tópicos." />
                    <RepeatableFields title="Exemplos de utilização" values={agentUseCases} onChange={setAgentUseCases} maxItems={3} placeholder="Ex.: Preparar um relatório mensal" hint="Até 3 tópicos." />
                    <RepeatableFields title="O que você informa" values={agentInputs} onChange={setAgentInputs} maxItems={3} placeholder="Ex.: Uma planilha CSV" hint="Até 3 entradas." />
                    <RepeatableFields title="O que você recebe" values={agentOutputs} onChange={setAgentOutputs} maxItems={3} placeholder="Ex.: Um relatório organizado" hint="Até 3 resultados." />
                  </div>
                </div>

                <div className="workspace-form-section">
                  <div className="workspace-form-section-heading"><span>03</span><div><h2>Informações técnicas</h2><p>Informe os requisitos e as tecnologias associados ao agente.</p></div></div>
                  <div className="workspace-form-grid">
                    <label className="workspace-field"><span>Modelo</span><input value={agentModel} onChange={(event) => setAgentModel(event.target.value)} placeholder="Ex.: GPT-4.1, Claude Sonnet, Llama" maxLength={120} required /></label>
                    <label className="workspace-field"><span>Nível de utilização</span><select value={agentUsageLevel} onChange={(event) => setAgentUsageLevel(event.target.value as typeof agentUsageLevel)} required><option value="">Selecione o nível</option><option value="beginner">Iniciante</option><option value="moderate">Moderado</option><option value="advanced">Avançado</option></select></label>
                    <label className="workspace-field full"><span>Atualização</span><input value={agentUpdateInfo} onChange={(event) => setAgentUpdateInfo(event.target.value)} placeholder="Ex.: Atualizado em 15/12/2026 · Versão 1.2.0" maxLength={500} required /></label>
                    <div className="workspace-field full"><RepeatableFields title="Integrações" values={agentIntegrations} onChange={setAgentIntegrations} placeholder="Ex.: Google Drive, Slack, GitHub" minItems={0} hint="Adicione as plataformas e serviços compatíveis. Campo opcional." /></div>
                  </div>
                </div>

                <div className="workspace-publish-footer">
                  <p>Ao enviar, você confirma que as informações são corretas e que tem autorização para disponibilizar a solução. O envio não publica o agente automaticamente.</p>
                  <button className="workspace-primary-button" type="submit" disabled={isPublishingAgent}>
                    {isPublishingAgent ? <><Activity size={16} /> Enviando...</> : <><PackagePlus size={16} /> Enviar para análise</>}
                  </button>
                </div>
              </form>
            </section>
          )}

          {activePage === 'sales' && (
            <>
              <PageHeader eyebrow="DEVELOPER STUDIO" title="Vendas e clientes" description="Acompanhe quem comprou seus agentes, o volume de vendas e os valores gerados." />
              <div className="workspace-metrics-grid sales-metrics">
                <MetricCard icon={CircleDollarSign} label="Receita bruta" detail="Valor total dos pedidos" />
                <MetricCard icon={Wallet} label="Receita líquida" detail="Após taxas e comissões" />
                <MetricCard icon={ShoppingBag} label="Pedidos pagos" detail="Transações confirmadas" />
                <MetricCard icon={Users} label="Compradores" detail="Clientes únicos" />
              </div>
              <section className="workspace-panel workspace-sales-panel">
                <div className="workspace-sales-heading">
                  <div><h2>Movimentação comercial</h2><p>Consulte transações individuais ou acompanhe os repasses.</p></div>
                  <div className="workspace-sales-tabs" role="tablist" aria-label="Dados comerciais">
                    <button type="button" role="tab" aria-selected={salesTab === 'transactions'} className={salesTab === 'transactions' ? 'is-active' : ''} onClick={() => setSalesTab('transactions')}>Transações</button>
                    <button type="button" role="tab" aria-selected={salesTab === 'payouts'} className={salesTab === 'payouts' ? 'is-active' : ''} onClick={() => setSalesTab('payouts')}>Repasses</button>
                  </div>
                </div>
                {salesTab === 'transactions' ? (
                  <>
                    <div className="workspace-table-toolbar sales-toolbar">
                      <label className="workspace-search-field"><Search size={16} /><input value={salesSearch} onChange={(event) => setSalesSearch(event.target.value)} placeholder="Buscar comprador ou agente" /></label>
                      <select aria-label="Filtrar período" value={salesPeriod} onChange={(event) => setSalesPeriod(event.target.value)}><option value="30">Últimos 30 dias</option><option value="7">Últimos 7 dias</option><option value="90">Últimos 90 dias</option><option value="all">Todo o período</option></select>
                      <select aria-label="Filtrar transações por status" value={salesStatus} onChange={(event) => setSalesStatus(event.target.value)}><option value="all">Todos os status</option><option value="paid">Pago</option><option value="pending">Pendente</option><option value="refunded">Estornado</option></select>
                    </div>
                    <div className="workspace-table-wrap">
                      <table className="workspace-table">
                        <thead><tr><th>Comprador</th><th>Agente adquirido</th><th>Data</th><th>Pedido</th><th>Valor</th><th>Status</th></tr></thead>
                        <tbody><EmptyTable icon={salesSearch || salesStatus !== 'all' ? Search : Users} title={salesSearch || salesStatus !== 'all' ? 'Nenhuma transação encontrada' : 'Nenhuma venda registrada'} description={salesSearch || salesStatus !== 'all' ? 'Ajuste os filtros para consultar outras transações.' : 'Quando alguém comprar um dos seus agentes, você verá aqui quem comprou, qual solução adquiriu, a data e o valor da transação.'} colSpan={6} /></tbody>
                      </table>
                    </div>
                  </>
                ) : (
                  <div className="workspace-payouts-content">
                    <div className="workspace-payout-summary">
                      <div><span>Disponível para repasse</span><strong>—</strong><small>Valor liberado após confirmação financeira</small></div>
                      <div><span>Em processamento</span><strong>—</strong><small>Transações aguardando liquidação</small></div>
                      <div><span>Total já repassado</span><strong>—</strong><small>Histórico de pagamentos ao desenvolvedor</small></div>
                    </div>
                    <div className="workspace-table-wrap">
                      <table className="workspace-table">
                        <thead><tr><th>Período</th><th>Vendas incluídas</th><th>Valor</th><th>Data do repasse</th><th>Status</th></tr></thead>
                        <tbody><EmptyTable icon={Wallet} title="Nenhum repasse disponível" description="Os repasses serão listados após a configuração do recebimento e a liquidação das primeiras vendas." colSpan={5} /></tbody>
                      </table>
                    </div>
                  </div>
                )}
              </section>
              <p className="workspace-data-disclaimer"><Activity size={14} /> Os indicadores e registros comerciais serão preenchidos com dados reais quando as integrações de vendas e pagamentos estiverem ativas.</p>
            </>
          )}

          {activePage === 'settings' && (
            <section className="workspace-panel workspace-page-panel workspace-settings-page">
              <PageHeader eyebrow="CONTA" title="Configurações" description="Gerencie as informações e preferências da sua conta ScaleLess." />
              <div className="workspace-settings-layout">
                <nav className="workspace-settings-nav" aria-label="Seções de configurações">
                  <button className={settingsSection === 'profile' ? 'is-active' : ''} type="button" onClick={() => setSettingsSection('profile')}><UserRound size={17} /> Perfil</button>
                  <button className={settingsSection === 'security' ? 'is-active' : ''} type="button" onClick={() => setSettingsSection('security')}><LockKeyhole size={17} /> Segurança</button>
                  <button className={settingsSection === 'notifications' ? 'is-active' : ''} type="button" onClick={() => setSettingsSection('notifications')}><Activity size={17} /> Notificações</button>
                  <button className={settingsSection === 'preferences' ? 'is-active' : ''} type="button" onClick={() => setSettingsSection('preferences')}><Settings size={17} /> Preferências</button>
                </nav>
                <div className="workspace-settings-detail">
                  {settingsSection === 'profile' && <><div className="workspace-settings-detail-heading"><h2>Perfil</h2><p>Informações associadas à sua conta ScaleLess.</p></div><div className="workspace-profile-block"><span className="workspace-avatar large">{initials}</span><div><strong>{displayName}</strong><p>{user.email}</p></div></div><div className="workspace-settings-field"><span>Nome de exibição</span><input value={displayName} readOnly /></div><div className="workspace-settings-field"><span>E-mail</span><input value={user.email} readOnly /></div><p className="workspace-settings-footnote">A edição dos dados do perfil ainda não está disponível.</p></>}
                  {settingsSection === 'security' && <><div className="workspace-settings-detail-heading"><h2>Segurança</h2><p>Controles de acesso e proteção da conta.</p></div><div className="workspace-settings-option"><div><strong>Senha</strong><p>A alteração de senha será disponibilizada nesta área.</p></div><span className="workspace-feature-status">Indisponível</span></div><div className="workspace-settings-option"><div><strong>Autenticação em duas etapas</strong><p>Uma camada adicional de proteção para sua conta.</p></div><span className="workspace-feature-status">Indisponível</span></div><div className="workspace-settings-option"><div><strong>Sessões ativas</strong><p>Visualização dos dispositivos conectados.</p></div><span className="workspace-feature-status">Indisponível</span></div></>}
                  {settingsSection === 'notifications' && <><div className="workspace-settings-detail-heading"><h2>Notificações</h2><p>Preferências de comunicação da plataforma.</p></div><div className="workspace-settings-option"><div><strong>Atualizações de agentes</strong><p>Novas versões e alterações nos agentes da sua biblioteca.</p></div><span className="workspace-feature-status">Indisponível</span></div><div className="workspace-settings-option"><div><strong>Compras e pagamentos</strong><p>Confirmações e atualizações de cobrança.</p></div><span className="workspace-feature-status">Indisponível</span></div><div className="workspace-settings-option"><div><strong>Comunicados da ScaleLess</strong><p>Informações e novidades sobre a plataforma.</p></div><span className="workspace-feature-status">Indisponível</span></div></>}
                  {settingsSection === 'preferences' && <><div className="workspace-settings-detail-heading"><h2>Preferências</h2><p>Personalize a interface da plataforma.</p></div><div className="workspace-settings-option"><div><strong>Aparência</strong><p>Escolha entre o tema claro e escuro.</p></div><button className="workspace-secondary-button" type="button" onClick={onToggleTheme}>{theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}{theme === 'dark' ? 'Tema claro' : 'Tema escuro'}</button></div><div className="workspace-settings-option"><div><strong>Idioma</strong><p>Idioma atual da interface.</p></div><span className="workspace-feature-status">Português (Brasil)</span></div></>}
                  <div className="workspace-settings-bottom"><span>Precisa encerrar sua sessão?</span><button type="button" onClick={onLogout}>Sair da conta <ArrowRight size={14} /></button></div>
                </div>
              </div>
            </section>
          )}

          <footer className="workspace-footer"><span>© {new Date().getFullYear()} ScaleLess</span><span>Workspace</span></footer>
        </div>
      </main>
    </div>
  )
}
