import { useEffect, useState } from 'react'
import { Check, ChevronDown, Copy, Star, X } from 'lucide-react'
import type { Agent } from '../agent-card/agent-card'
import Robot from '../robot/robot'
import './agent-details-modal.css'

interface Props {
  agent: Agent
  onClose: () => void
  onContinue: (agent: Agent) => void
}

export default function AgentDetailsModal({
  agent,
  onClose,
  onContinue,
}: Props) {
  const [copied, setCopied] = useState(false)

  const isFree = agent.pricing === 'free'

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', onKeyDown)
    document.body.classList.add('modal-open')

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.classList.remove('modal-open')
    }
  }, [onClose])

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(agent.prompt)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const hasAdditionalInfo =
    agent.useCases.length > 0 ||
    agent.inputs.length > 0 ||
    agent.outputs.length > 0 ||
    Boolean(agent.model) ||
    Boolean(agent.difficulty) ||
    Boolean(agent.updatedAt) ||
    agent.integrations.length > 0

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="agent-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="agent-modal-title"
        style={{ ['--agent-accent' as string]: agent.accent }}
      >
        <div className="agent-cover">
          <Robot
            variant={agent.name.length}
            accent={agent.accent}
            size={108}
          />

          <button
            className="modal-close"
            onClick={onClose}
            aria-label="Fechar"
            type="button"
          >
            <X size={18} />
          </button>
        </div>

        <div className="agent-content">
          <header className="agent-intro">
            <h2 id="agent-modal-title">{agent.name}</h2>

            <div className="agent-byline">
              <span>por {agent.creator}</span>
              <span className="byline-separator">·</span>
              <span>{agent.category}</span>
              <span className="byline-separator">·</span>
              <span className={isFree ? 'access-free' : 'access-paid'}>
                {isFree ? 'Gratuito' : 'Premium'}
              </span>
            </div>

            <div className="agent-rating">
              <Star size={13} fill="currentColor" strokeWidth={0} />
              <strong>{agent.rating}</strong>
              <span>{agent.reviews} avaliações</span>
            </div>

            <p className="agent-description">
              {agent.longDescription || agent.description}
            </p>
          </header>

          {agent.description &&
            agent.longDescription &&
            agent.description !== agent.longDescription && (
              <section className="agent-secondary-description">
                <p>{agent.description}</p>
              </section>
            )}

          {agent.capabilities.length > 0 && (
            <section className="agent-benefits">
              <h3>O que você pode fazer</h3>

              <ul>
                {agent.capabilities.map((item, index) => (
                  <li key={`${item}-${index}`}>
                    <Check size={15} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="agent-price">
            <strong>{isFree ? 'Gratuito' : agent.price}</strong>

            {!isFree && (
              <span>{agent.billing ?? 'Pagamento único'}</span>
            )}
          </section>

          {isFree && agent.prompt && (
            <section className="agent-included">
              <div className="included-heading">
                <h3>O que vem no acesso</h3>
              </div>

              <details className="included-item" open>
                <summary>
                  <span className="included-name">Prompt principal</span>

                  <span className="included-toggle">
                    <span className="included-show">Visualizar</span>
                    <span className="included-hide">Recolher</span>
                    <ChevronDown size={15} />
                  </span>
                </summary>

                <div className="included-content">
                  <pre>{agent.prompt}</pre>

                  <button
                    className="copy-prompt"
                    onClick={copyPrompt}
                    type="button"
                    aria-live="polite"
                  >
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    {copied ? 'Copiado' : 'Copiar prompt'}
                  </button>
                </div>
              </details>
            </section>
          )}

          {hasAdditionalInfo && (
            <section className="agent-more-info">
              <details className="agent-disclosure">
                <summary>
                  <span className="disclosure-heading">
                    <strong>Funcionamento e especificações</strong>
                    <small>
                      Informações adicionais sobre o agente
                    </small>
                  </span>

                  <ChevronDown
                    className="disclosure-chevron"
                    size={17}
                    strokeWidth={1.8}
                  />
                </summary>

                <div className="disclosure-content">
                  {agent.useCases.length > 0 && (
                    <div className="additional-section">
                      <h4>Exemplos de utilização</h4>

                      <ul className="simple-list">
                        {agent.useCases.map((item, index) => (
                          <li key={`${item}-${index}`}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {(agent.inputs.length > 0 ||
                    agent.outputs.length > 0) && (
                    <div className="additional-section">
                      <h4>Entradas e resultados</h4>

                      <div className="additional-columns">
                        {agent.inputs.length > 0 && (
                          <div>
                            <span>O que você informa</span>

                            <ul className="simple-list">
                              {agent.inputs.map((item, index) => (
                                <li key={`${item}-${index}`}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {agent.outputs.length > 0 && (
                          <div>
                            <span>O que você recebe</span>

                            <ul className="simple-list">
                              {agent.outputs.map((item, index) => (
                                <li key={`${item}-${index}`}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {(agent.model ||
                    agent.difficulty ||
                    agent.updatedAt ||
                    agent.integrations.length > 0) && (
                    <div className="additional-section">
                      <h4>Informações técnicas</h4>

                      <dl className="technical-list">
                        {agent.model && (
                          <div>
                            <dt>Modelo</dt>
                            <dd>{agent.model}</dd>
                          </div>
                        )}

                        {agent.difficulty && (
                          <div>
                            <dt>Nível de utilização</dt>
                            <dd>{agent.difficulty}</dd>
                          </div>
                        )}

                        {agent.updatedAt && (
                          <div>
                            <dt>Atualização</dt>
                            <dd>{agent.updatedAt}</dd>
                          </div>
                        )}

                        {agent.integrations.length > 0 && (
                          <div>
                            <dt>Integrações</dt>
                            <dd>{agent.integrations.join(', ')}</dd>
                          </div>
                        )}
                      </dl>
                    </div>
                  )}
                </div>
              </details>
            </section>
          )}

          <section className="agent-purchase">
            <button
              className="btn btn-brand modal-cta"
              onClick={() => onContinue(agent)}
              type="button"
            >
              {isFree ? 'Usar agente' : `Comprar por ${agent.price}`}
            </button>

            {isFree && (
              <p>Entre na sua conta para começar a utilizar.</p>
            )}
          </section>
        </div>
      </section>
    </div>
  )
}