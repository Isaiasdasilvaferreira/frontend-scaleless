import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BarChart3,
  Bot,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Code2,
  Cpu,
  Database,
  FileText,
  GraduationCap,
  Headset,
  Image,
  Languages,
  Layers3,
  Megaphone,
  Monitor,
  Palette,
  Search,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
  Wallet,
  Workflow,
  Wrench,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Agent } from '../agent-card/agent-card'
import AgentCard from '../agent-card/agent-card'
import './section-agent.css'

interface Props {
  items: Agent[]
  all: Agent[]
  query: string
  onQuery: (value: string) => void
  onClear: () => void
  onSelect: (agent: Agent) => void
}

const INITIAL_VISIBLE = 3

const normalizeCategory = (value: string) =>
  value
    .toLocaleLowerCase('pt-BR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

export const categoryAnchor = (category: string) =>
  `category-${normalizeCategory(category).replace(/[^a-z0-9]+/g, '-')}`

const categoryIcons: { keywords: string[]; icon: LucideIcon }[] = [
  {
    keywords: ['atendimento', 'comercio', 'varejo', 'loja'],
    icon: Store,
  },
  {
    keywords: ['desenvolvimento', 'programacao', 'software', 'codigo'],
    icon: Monitor,
  },
  {
    keywords: ['vendas', 'e-commerce', 'ecommerce', 'compras'],
    icon: ShoppingBag,
  },
  {
    keywords: ['suporte', 'relacionamento', 'sac', 'customer service'],
    icon: Headset,
  },
  {
    keywords: ['marketing', 'publicidade', 'divulgacao'],
    icon: Megaphone,
  },
  {
    keywords: ['design', 'criacao', 'criativo'],
    icon: Palette,
  },
  {
    keywords: ['financeiro', 'financas', 'contabilidade', 'pagamento'],
    icon: Wallet,
  },
  {
    keywords: ['dados', 'analise', 'analytics', 'indicadores'],
    icon: BarChart3,
  },
  {
    keywords: ['educacao', 'ensino', 'aprendizado'],
    icon: GraduationCap,
  },
  {
    keywords: ['pesquisa', 'investigacao'],
    icon: Search,
  },
  {
    keywords: ['conteudo', 'escrita', 'redacao', 'documentacao'],
    icon: FileText,
  },
  {
    keywords: ['imagem', 'fotografia', 'foto'],
    icon: Image,
  },
  {
    keywords: ['seguranca', 'privacidade'],
    icon: ShieldCheck,
  },
  {
    keywords: ['automacao', 'integracao', 'processos'],
    icon: Workflow,
  },
  {
    keywords: ['gestao', 'negocios', 'administracao'],
    icon: Briefcase,
  },
  {
    keywords: ['recursos humanos', 'recrutamento', 'equipe'],
    icon: Users,
  },
  {
    keywords: ['idiomas', 'traducao', 'linguas'],
    icon: Languages,
  },
  {
    keywords: ['banco de dados', 'infraestrutura', 'armazenamento'],
    icon: Database,
  },
  {
    keywords: ['inteligencia artificial', 'ia'],
    icon: Bot,
  },
  {
    keywords: ['hardware', 'computacao'],
    icon: Cpu,
  },
  {
    keywords: ['manutencao', 'ferramentas', 'reparos'],
    icon: Wrench,
  },
  {
    keywords: ['programador', 'engenharia de software'],
    icon: Code2,
  },
]

const getCategoryIcon = (category: string): LucideIcon => {
  const normalized = normalizeCategory(category)

  const match = categoryIcons.find(({ keywords }) =>
    keywords.some((keyword) => normalized.includes(keyword)),
  )

  return match?.icon ?? Layers3
}

export default function SectionAgent({
  items,
  all,
  query,
  onQuery,
  onClear,
  onSelect,
}: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [shortcut, setShortcut] = useState('Ctrl K')
  const [activeCategory, setActiveCategory] = useState('')
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    () => new Set(),
  )

  const categories = useMemo(
    () =>
      Array.from(new Set(all.map((agent) => agent.category)))
        .sort((a, b) => a.localeCompare(b, 'pt-BR'))
        .map((name) => ({
          name,
          count: all.filter((agent) => agent.category === name).length,
        })),
    [all],
  )

  const grouped = useMemo(
    () =>
      Array.from(new Set(items.map((agent) => agent.category)))
        .sort((a, b) => a.localeCompare(b, 'pt-BR'))
        .map((category) => ({
          category,
          agents: items
            .filter((agent) => agent.category === category)
            .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
        })),
    [items],
  )

  useEffect(() => {
    setShortcut(/mac|iphone|ipad/i.test(navigator.platform) ? '⌘ K' : 'Ctrl K')

    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        input.current?.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const goToCategory = (category: string) => {
    setActiveCategory(category)

    const scroll = () => {
      const section = document.getElementById(categoryAnchor(category))

      section?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
        block: 'start',
      })
    }

    if (query) {
      onClear()
      window.setTimeout(scroll, 80)
    } else {
      scroll()
    }
  }

  const toggleCategory = (category: string) => {
    setExpandedCategories((current) => {
      const next = new Set(current)

      if (next.has(category)) next.delete(category)
      else next.add(category)

      return next
    })
  }

  const clearSearch = () => {
    onClear()
    setActiveCategory('')
    input.current?.focus()
  }

  return (
    <section className="agents-shell" aria-label="Catálogo de agentes">
      <header className="agents-toolbar">
        <div className="agents-toolbar-heading">
          <span className="agents-eyebrow">CATÁLOGO</span>

          <div className="agents-title-row">
            <h2>Explore por categoria</h2>
            <span className="agents-category-total">{categories.length}</span>
          </div>

          <p>Encontre agentes para cada necessidade.</p>
        </div>

        <label className="agents-search">
          <span className="agents-search-icon">
            <Search size={19} strokeWidth={1.9} />
          </span>

          <input
            ref={input}
            type="search"
            value={query}
            onChange={(event) => {
              onQuery(event.target.value)
              setActiveCategory('')
            }}
            placeholder="Buscar por agente, tarefa ou especialidade..."
            aria-label="Buscar agentes"
          />

          {query ? (
            <button
              className="agents-search-clear"
              type="button"
              onClick={clearSearch}
              aria-label="Limpar busca"
            >
              <X size={16} />
            </button>
          ) : (
            <kbd>{shortcut}</kbd>
          )}
        </label>
      </header>

      <nav className="agents-category-nav" aria-label="Navegar por categoria">
        {categories.map(({ name, count }) => {
          const CategoryIcon = getCategoryIcon(name)

          return (
            <button
              key={name}
              type="button"
              className={activeCategory === name ? 'is-active' : ''}
              onClick={() => goToCategory(name)}
              aria-current={activeCategory === name ? 'location' : undefined}
            >
              <CategoryIcon
                size={15}
                strokeWidth={1.8}
                aria-hidden="true"
              />

              <span>{name}</span>
              <small>{count}</small>
            </button>
          )
        })}
      </nav>

      <div className="agents-results" aria-live="polite">
        <div className="agents-results-heading">
          <h3>{query ? 'Resultados da busca' : 'Todos os agentes'}</h3>

          <span>
            {items.length} {items.length === 1 ? 'agente' : 'agentes'}
          </span>
        </div>

        {items.length === 0 ? (
          <div className="agents-empty">
            <span className="agents-empty-icon">
              <Search size={23} />
            </span>

            <h3>Nenhum agente encontrado</h3>

            <p>Tente buscar por outro nome, tarefa ou categoria.</p>

            <button type="button" onClick={clearSearch}>
              Limpar busca
            </button>
          </div>
        ) : (
          <div className="agent-category-sections">
            {grouped.map(({ category, agents }) => {
              const canExpand = agents.length > INITIAL_VISIBLE
              const isExpanded = expandedCategories.has(category)

              const visibleAgents = canExpand && !isExpanded
                ? agents.slice(0, INITIAL_VISIBLE)
                : agents

              const categoryId = categoryAnchor(category)

              return (
                <section
                  className="agent-category-card"
                  key={category}
                  id={categoryId}
                  aria-labelledby={`${categoryId}-title`}
                >
                  <header className="agent-category-header">
                    <div className="agent-category-title">
                      <span className="agent-category-marker" />

                      <h3 id={`${categoryId}-title`}>{category}</h3>
                    </div>

                    <span className="agent-category-count">
                      {agents.length} {agents.length === 1 ? 'agente' : 'agentes'}
                    </span>
                  </header>

                  <div className="category-agent-grid">
                    {visibleAgents.map((agent) => (
                      <AgentCard
                        key={agent.name}
                        agent={agent}
                        index={all.indexOf(agent)}
                        onSelect={onSelect}
                      />
                    ))}
                  </div>

                  {canExpand && (
                    <button
                      className="category-expand"
                      type="button"
                      onClick={() => toggleCategory(category)}
                      aria-expanded={isExpanded}
                    >
                      {isExpanded
                        ? 'Mostrar menos'
                        : `Ver todos os ${agents.length} agentes`}

                      {isExpanded
                        ? <ChevronUp size={16} />
                        : <ChevronDown size={16} />}
                    </button>
                  )}
                </section>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}