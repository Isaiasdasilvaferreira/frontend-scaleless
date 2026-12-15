import type { MouseEvent } from 'react'
import { ArrowUpRight, Star, Zap } from 'lucide-react'
import Robot from '../robot/robot'
import './agent-card.css'

export interface Agent {
  name: string
  category: string
  description: string
  accent: string
  creator: string
  rating: string
  reviews: string
  badge?: string
  preview?: string[]
  pricing: 'free' | 'paid'
  price?: string
  billing?: string
  longDescription: string
  capabilities: string[]
  useCases: string[]
  prompt: string
  inputs: string[]
  outputs: string[]
  integrations: string[]
  model: string
  difficulty: string
  updatedAt: string
}

interface Props { agent: Agent; index: number; featured?: boolean; onSelect: (agent: Agent) => void }

export default function AgentCard({ agent, index, featured = false, onSelect }: Props) {
  const { name, badge, description, accent, creator, rating, reviews, preview, pricing, price, billing } = agent

  const track = (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }

  return (
    <article className={featured ? 'card feature' : 'card'} style={{ ['--accent' as string]: accent }} onMouseMove={track}>
      <div className="stage">
        <div className="card-labels">
          {badge && <span className="badge">{badge}</span>}
          <span className={pricing === 'free' ? 'price-tag free' : 'price-tag'}>
            {pricing === 'free' ? 'Grátis' : `${price} ${billing ?? ''}`}
          </span>
        </div>
        <Robot variant={index} accent={accent} size={featured ? 168 : 84} />
      </div>

      <div className="card-body">
        <div className="card-heading">
          <div>
            <h3>{name}</h3>
          </div>
          <span className="card-open-icon" aria-hidden="true"><ArrowUpRight size={16} /></span>
        </div>
        <p className="desc">{description}</p>

        {featured && preview && (
          <ul className="log" aria-label="Exemplo de execução">
            {preview.map((l) => <li key={l}>{l}</li>)}
            <li className="cursor" aria-hidden="true" />
          </ul>
        )}

        <div className="stats">
          <div><b className="creator">{creator}</b><span>Criador</span></div>
          <div><b><Star size={13} fill="currentColor" strokeWidth={0} /> {rating}</b><span>{reviews} avaliações</span></div>
        </div>
        <button className="btn btn-add" onClick={() => onSelect(agent)}>
          {pricing === 'free' ? <><Zap size={15} /> Usar agente</> : <>Comprar agente <ArrowUpRight size={15} /></>}
        </button>
      </div>
    </article>
  )
}
