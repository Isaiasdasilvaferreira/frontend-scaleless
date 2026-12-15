import { useEffect, useRef, useState, type FocusEvent, type FormEvent } from 'react'
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Code,
  Code2,
  Cpu,
  Coffee,
  Database,
  Eye,
  EyeOff,
  FileSearch,
  FileSpreadsheet,
  FileText,
  Headset,
  Mail,
  Megaphone,
  MessageCircle,
  Palette,
  Search,
  Wallet,
  Workflow,
  type LucideIcon,
} from 'lucide-react'
import { api } from '../../services/api.js'
import Logo from '../logo/logo'
import './auth-page.css'

export type AuthMode = 'login' | 'signup'
type Theme = 'light' | 'dark'
type Feedback = { kind: 'error' | 'info'; text: string } | null
type Mood = 'idle' | 'error' | 'happy'
type Look = 'idle' | 'form' | 'pass' | 'peek'
type BubbleTone = 'task' | 'error' | 'happy' | 'shy'
type Bubble = { tone: BubbleTone; text: string; icon: LucideIcon }
type AgentTask = { text: string; icon: LucideIcon }

export interface CatalogStats {
  agents: number
  free: number
  categories: number
}

interface Props {
  mode: AuthMode
  theme: Theme
  onToggleTheme: () => void
  onNavigate: (page: 'marketplace' | 'login' | 'signup' | 'workspace') => void
  stats?: CatalogStats
  agentName?: string
  agentAction?: 'buy' | 'use'
  onGoogleSignIn?: () => void
  onForgotPassword?: () => void
}

const CATEGORIES: { label: string; icon: LucideIcon }[] = [
  { label: 'Atendimento', icon: Headset },
  { label: 'Dados', icon: Database },
  { label: 'Desenvolvimento', icon: Code },
  { label: 'Design', icon: Palette },
  { label: 'Finanças', icon: Wallet },
  { label: 'Lifestyle', icon: Coffee },
  { label: 'Marketing', icon: Megaphone },
  { label: 'Operações', icon: Workflow },
  { label: 'Produtividade', icon: ClipboardList },
]

const AGENT_TASKS: AgentTask[] = [
  { text: 'Executando a tarefa', icon: ClipboardList },
  { text: 'Organizando a planilha', icon: FileSpreadsheet },
  { text: 'Verificando os dados', icon: Search },
  { text: 'Respondendo clientes', icon: MessageCircle },
  { text: 'Gerando o relatório', icon: FileText },
  { text: 'Analisando métricas', icon: BarChart3 },
  { text: 'Classificando e-mails', icon: Mail },
  { text: 'Revisando o código', icon: Code2 },
  { text: 'Resumindo documentos', icon: FileSearch },
  { text: 'Agendando reuniões', icon: CalendarDays },
]

const TASK_INTERVAL = 4600
const BELT_ROWS = [CATEGORIES, [...CATEGORIES.slice(5), ...CATEGORIES.slice(0, 5)]]

function CategoryBelt() {
  return (
    <div className="auth-showcase">
      <p className="auth-showcase-title">Agentes para cada área do seu trabalho</p>
      <div className="auth-belts">
        {BELT_ROWS.map((row, rowIndex) => (
          <div className={`auth-belt-track${rowIndex === 1 ? ' auth-belt-track-rev' : ''}`} key={rowIndex}>
            {[0, 1].map((copy) => {
              const hidden = rowIndex === 1 || copy === 1
              return (
                <ul
                  className="auth-belt-set"
                  key={copy}
                  aria-hidden={hidden ? true : undefined}
                  aria-label={hidden ? undefined : 'Categorias de agentes'}
                >
                  {row.map(({ label, icon: Icon }) => (
                    <li className="auth-chip" key={label}>
                      <Icon size={18} strokeWidth={1.8} />
                      {label}
                    </li>
                  ))}
                </ul>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

function Mascot({
  look,
  mood,
}: {
  look: Look
  mood: Mood
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0

    const onMove = (event: PointerEvent) => {
      if (frame) window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect()
        const dx = event.clientX - (rect.left + rect.width / 2)
        const dy = event.clientY - (rect.top + rect.height * 0.4)
        const distance = Math.hypot(dx, dy) || 1
        const strength = Math.min(1, distance / 320)

        el.style.setProperty('--px', `${(dx / distance) * 6 * strength}px`)
        el.style.setProperty('--py', `${(dy / distance) * 5 * strength}px`)
      })
    }

    window.addEventListener('pointermove', onMove, { passive: true })

    return () => {
      window.removeEventListener('pointermove', onMove)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div
      className="auth-bot"
      ref={ref}
      data-look={look}
      data-mood={mood}
      data-sit="true"
      aria-hidden="true"
    >
      <div className="auth-bot-seat">
        <div className="auth-bot-rig">
          <span className="auth-bot-logo">
            <Logo size={30} />
          </span>
          <svg viewBox="0 0 240 292" focusable="false">
            <rect className="bot-chair" x="50" y="170" width="140" height="100" rx="28" />
            <line className="bot-antenna" x1="120" y1="46" x2="120" y2="30" />
            <rect className="bot-head" x="36" y="46" width="168" height="132" rx="46" />
            <rect className="bot-screen" x="56" y="66" width="128" height="92" rx="32" />

            <g className="bot-eyes">
              <g transform="translate(96 104)">
                <ellipse className="bot-eye" rx="13" ry="17" />
                <circle className="bot-glint" cx="-4" cy="-6" r="4" />
              </g>
              <g transform="translate(144 104)">
                <ellipse className="bot-eye" rx="13" ry="17" />
                <circle className="bot-glint" cx="-4" cy="-6" r="4" />
              </g>
            </g>
            <g className="bot-joy">
              <path d="M82 110Q96 92 110 110" />
              <path d="M130 110Q144 92 158 110" />
            </g>

            <path className="bot-mouth bot-mouth-idle" d="M106 138Q120 148 134 138" />
            <path className="bot-mouth bot-mouth-flat" d="M108 141L132 141" />
            <path className="bot-mouth bot-mouth-big" d="M100 134Q120 160 140 134" />

            <g transform="translate(100 244)">
              <circle className="bot-blur" r="34" />
              <g className="bot-leg bot-leg-a">
                <rect className="bot-limb" x="-6" y="-4" width="12" height="28" rx="6" />
                <ellipse className="bot-foot" cx="3" cy="26" rx="13" ry="7" />
              </g>
            </g>
            <g transform="translate(140 244)">
              <circle className="bot-blur" r="34" />
              <g className="bot-leg bot-leg-b">
                <rect className="bot-limb" x="-6" y="-4" width="12" height="28" rx="6" />
                <ellipse className="bot-foot" cx="3" cy="26" rx="13" ry="7" />
              </g>
            </g>

            <rect className="bot-torso" x="72" y="186" width="96" height="62" rx="26" />
            <circle className="bot-core" cx="120" cy="217" r="9" />

            <g className="bot-arm bot-arm-l" transform="translate(82 174)">
              <g className="bot-arm-upper bot-arm-upper-l">
                <path className="bot-arm-shell" d="M0 0 C-12 9 -16 22 -10 34" />
                <path className="bot-arm-highlight" d="M-2 3 C-10 12 -12 23 -8 31" />
                <g transform="translate(-10 34)">
                  <g className="bot-arm-forearm bot-arm-forearm-l">
                    <path className="bot-arm-shell" d="M0 0 C-8 12 -8 30 -2 43" />
                    <path className="bot-arm-highlight" d="M-1 2 C-7 14 -7 31 -4 41" />
                    <circle className="bot-hand-palm" cx="-2" cy="43" r="15" />
                  </g>
                </g>
              </g>
            </g>
            <g className="bot-arm bot-arm-r" transform="translate(158 174)">
              <g className="bot-arm-upper bot-arm-upper-r">
                <path className="bot-arm-shell" d="M0 0 C12 9 16 22 10 34" />
                <path className="bot-arm-highlight" d="M2 3 C10 12 12 23 8 31" />
                <g transform="translate(10 34)">
                  <g className="bot-arm-forearm bot-arm-forearm-r">
                    <path className="bot-arm-shell" d="M0 0 C8 12 8 30 2 43" />
                    <path className="bot-arm-highlight" d="M1 2 C7 14 7 31 4 41" />
                    <circle className="bot-hand-palm" cx="2" cy="43" r="15" />
                  </g>
                </g>
              </g>
            </g>
          </svg>
        </div>
      </div>

      <svg className="auth-desk" viewBox="0 0 240 292" focusable="false">
        <rect className="desk-front" x="-44" y="238" width="328" height="70" rx="10" />
        <rect className="desk-top" x="-44" y="228" width="328" height="12" rx="6" />

        <g className="desk-mug">
          <path className="mug-steam" d="M20 202q-5-7 0-13t0-12" />
          <path className="mug-steam mug-steam-b" d="M30 204q-5-7 0-13t0-12" />
          <rect className="mug-body" x="12" y="206" width="26" height="22" rx="5" />
          <path className="mug-handle" d="M38 211h3a6 6 0 0 1 0 12h-3" />
        </g>

        <rect className="desk-neck" x="226" y="214" width="12" height="14" />
        <rect className="desk-base" x="212" y="224" width="40" height="5" rx="2.5" />
        <rect className="desk-monitor" x="186" y="150" width="92" height="66" rx="9" />
        <rect className="desk-screen" x="192" y="156" width="80" height="54" rx="5" />
        <g className="desk-code">
          <rect className="code-line" x="200" y="163" width="52" height="5" rx="2.5" />
          <rect className="code-line" x="208" y="172" width="40" height="5" rx="2.5" />
          <rect className="code-line" x="208" y="181" width="52" height="5" rx="2.5" />
          <rect className="code-line" x="200" y="190" width="30" height="5" rx="2.5" />
          <rect className="code-line" x="208" y="199" width="46" height="5" rx="2.5" />
          <rect className="code-cursor" x="258" y="198" width="4" height="7" rx="1" />
        </g>

        <rect className="desk-keys" x="82" y="221" width="76" height="8" rx="3" />
        <g className="sit-hands">
          <g className="sit-hand sit-hand-l"><circle cx="102" cy="214" r="15" /></g>
          <g className="sit-hand sit-hand-r"><circle cx="138" cy="214" r="15" /></g>
        </g>
      </svg>
    </div>
  )
}

export default function AuthPage({
  mode,
  theme,
  onNavigate,
  agentName,
  agentAction,
  onGoogleSignIn,
  onForgotPassword,
}: Props) {
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<Feedback>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [focusField, setFocusField] = useState<string | null>(null)
  const [mood, setMood] = useState<Mood>('idle')
  const [taskIndex, setTaskIndex] = useState(0)
  const [typedText, setTypedText] = useState('')
  const moodTimer = useRef<number | undefined>(undefined)
  const isSignup = mode === 'signup'
  const mismatch = isSignup && confirmPassword.length > 0 && password !== confirmPassword

  useEffect(() => () => window.clearTimeout(moodTimer.current), [])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = window.setInterval(() => {
      setTaskIndex((index) => (index + 1) % AGENT_TASKS.length)
    }, TASK_INTERVAL)

    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    const text = mood === 'error'
      ? 'Ops, confira os campos'
      : mood === 'happy'
        ? 'Tudo certo!'
        : focusField === 'password' && !showPassword
          ? 'Não estou olhando'
          : AGENT_TASKS[taskIndex].text

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTypedText(text)
      return
    }

    setTypedText('')
    let position = 0
    const timer = window.setInterval(() => {
      position += 1
      setTypedText(text.slice(0, position))
      if (position >= text.length) window.clearInterval(timer)
    }, 30)

    return () => window.clearInterval(timer)
  }, [mood, focusField, showPassword, taskIndex])

  const flash = (next: Mood, ms = 1800) => {
    window.clearTimeout(moodTimer.current)
    setMood(next)
    moodTimer.current = window.setTimeout(() => setMood('idle'), ms)
  }

  const look: Look = focusField === 'password' ? (showPassword ? 'peek' : 'pass') : focusField ? 'form' : 'idle'
  const bubble: Bubble = mood === 'error'
    ? { tone: 'error', text: 'Ops, confira os campos', icon: AlertCircle }
    : mood === 'happy'
      ? { tone: 'happy', text: 'Tudo certo!', icon: CheckCircle2 }
      : look === 'pass'
        ? { tone: 'shy', text: 'Não estou olhando', icon: EyeOff }
        : { tone: 'task', text: AGENT_TASKS[taskIndex].text, icon: AGENT_TASKS[taskIndex].icon }
  const BubbleIcon = bubble.icon

  const handleFocus = (event: FocusEvent<HTMLFormElement>) => {
    setFocusField((event.target as HTMLElement).dataset.field ?? null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isSubmitting) return

    setFeedback(null)

    if (isSignup && name.trim().length < 3) {
      setFeedback({
        kind: 'error',
        text: 'Informe seu nome completo para continuar.'
      })
      flash('error')
      return
    }

    if (isSignup && password !== confirmPassword) {
      setFeedback({
        kind: 'error',
        text: 'As senhas informadas não coincidem. Confira os campos e tente novamente.'
      })
      flash('error')
      return
    }

    setIsSubmitting(true)

    try {
      if (isSignup) {
        const response = await api.auth.register({
          fullName: name.trim(),
          email: email.trim(),
          password
        })

        if (response.data?.requiresEmailConfirmation) {
          setPassword('')
          setConfirmPassword('')
          setFeedback({
            kind: 'info',
            text: response.message || 'Conta criada. Verifique seu e-mail para confirmar o cadastro.'
          })
          flash('happy')
          return
        }

        setFeedback({
          kind: 'info',
          text: response.message || 'Conta criada com sucesso.'
        })
        flash('happy')
        onNavigate('workspace')
        return
      }

      const response = await api.auth.login({
        email: email.trim(),
        password
      })

      setFeedback({
        kind: 'info',
        text: response.message || 'Login realizado com sucesso.'
      })
      flash('happy')
      onNavigate('workspace')
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : 'Ocorreu um erro inesperado. Tente novamente.'

      setFeedback({
        kind: 'error',
        text: message
      })
      flash('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  const goTo = (target: 'login' | 'signup') => {
    if (target === mode || isSubmitting) return
    setFeedback(null)
    onNavigate(target)
  }

  return (
    <main className="auth" data-theme={theme}>
      <section className="auth-main">
        <header className="auth-top">
          <button className="auth-brand" type="button" onClick={() => onNavigate('marketplace')} aria-label="ScaleLess, voltar ao catálogo">
            <Logo size={30} />
            <span className="brand-name">ScaleLess</span>
          </button>
        </header>

        <div className="auth-body">
          <div className="auth-card" key={mode}>
            <button className="auth-back" type="button" onClick={() => onNavigate('marketplace')} disabled={isSubmitting}>
              <ArrowLeft size={15} />
              <span>Ver catálogo</span>
            </button>

            <div className="auth-tabs" role="group" aria-label="Tipo de acesso">
              <button type="button" aria-current={!isSignup ? 'page' : undefined} onClick={() => goTo('login')} disabled={isSubmitting}>Entrar</button>
              <button type="button" aria-current={isSignup ? 'page' : undefined} onClick={() => goTo('signup')} disabled={isSubmitting}>Criar conta</button>
            </div>

            <h1>{isSignup ? 'Crie sua conta' : 'Entre na sua conta'}</h1>
            <p className="auth-subtitle">
              {isSignup
                ? 'Você pode explorar o catálogo sem conta. Ela serve para usar e comprar agentes.'
                : 'Use o e-mail e a senha cadastrados para continuar.'}
            </p>

            {agentName && (
              <p className="auth-context">
                {agentAction === 'buy' ? 'Você está avançando para comprar' : 'Você escolheu usar'} <b>{agentName}</b>.{' '}
                {agentAction === 'buy' ? 'A compra será habilitada quando o checkout for integrado.' : 'Entre ou crie sua conta para continuar.'}
              </p>
            )}

            {onGoogleSignIn && (
              <>
                <button className="auth-google" type="button" onClick={onGoogleSignIn} disabled={isSubmitting}>
                  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.81z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.94-2.91l-3.88-3a7.2 7.2 0 0 1-10.72-3.78H1.34v3.1A12 12 0 0 0 12 24z" />
                    <path fill="#FBBC05" d="M5.34 14.31a7.2 7.2 0 0 1 0-4.62v-3.1H1.34a12 12 0 0 0 0 10.82l4-3.1z" />
                    <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.97 11.97 0 0 0 12 0 12 12 0 0 0 1.34 6.59l4 3.1A7.15 7.15 0 0 1 12 4.77z" />
                  </svg>
                  Continuar com Google
                </button>
                <div className="auth-or">ou use seu e-mail</div>
              </>
            )}

            <form className="auth-form" onSubmit={handleSubmit} onFocus={handleFocus} onBlur={() => setFocusField(null)}>
              {isSignup && (
                <label className="auth-field">
                  <span className="auth-label">Nome completo</span>
                  <input data-field="name" type="text" autoComplete="name" placeholder="Como podemos te chamar?" value={name} onChange={(event) => setName(event.target.value)} required disabled={isSubmitting} />
                </label>
              )}

              <label className="auth-field">
                <span className="auth-label">E-mail</span>
                <input data-field="email" type="email" autoComplete="email" inputMode="email" placeholder="voce@exemplo.com" value={email} onChange={(event) => setEmail(event.target.value)} required disabled={isSubmitting} />
              </label>

              <label className="auth-field">
                <span className="auth-label">Senha</span>
                <span className="auth-secret">
                  <input
                    data-field="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={isSignup ? 'new-password' : 'current-password'}
                    placeholder={isSignup ? 'Crie uma senha' : 'Sua senha'}
                    minLength={8}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    aria-describedby={isSignup ? 'password-hint' : undefined}
                    required
                    disabled={isSubmitting}
                  />
                  <button
                    className="auth-reveal"
                    data-field="password"
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => setShowPassword(!showPassword)}
                    aria-pressed={showPassword}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    disabled={isSubmitting}
                  >
                    {showPassword ? <EyeOff size={18} strokeWidth={1.8} /> : <Eye size={18} strokeWidth={1.8} />}
                  </button>
                </span>
                {isSignup && <small id="password-hint" className="auth-hint">Mínimo de 8 caracteres.</small>}
              </label>

              {!isSignup && onForgotPassword && (
                <button className="auth-forgot" type="button" onClick={onForgotPassword} disabled={isSubmitting}>Esqueceu a senha?</button>
              )}

              {isSignup && (
                <label className="auth-field">
                  <span className="auth-label">Confirmar senha</span>
                  <input
                    data-field="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Digite a senha novamente"
                    minLength={8}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    aria-invalid={mismatch}
                    aria-describedby={mismatch ? 'confirm-error' : undefined}
                    required
                    disabled={isSubmitting}
                  />
                  {mismatch && <small id="confirm-error" className="auth-hint auth-hint-error">As senhas ainda não coincidem.</small>}
                </label>
              )}

              <button className="auth-submit" type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
                <span>
                  {isSubmitting
                    ? 'Conectando...'
                    : isSignup
                      ? 'Criar conta'
                      : 'Entrar'}
                </span>
                {!isSubmitting && <ArrowRight size={18} />}
              </button>

              {feedback && <p className={`auth-feedback auth-feedback-${feedback.kind}`} role={feedback.kind === 'error' ? 'alert' : 'status'}>{feedback.text}</p>}
            </form>
          </div>
        </div>
      </section>

      <aside className="auth-aside" aria-label="Sobre a ScaleLess">
        <div className="auth-stage">
          <div className="auth-scene-orbit auth-scene-orbit-one" aria-hidden="true" />
          <div className="auth-scene-orbit auth-scene-orbit-two" aria-hidden="true" />
          <div className="auth-scene-card auth-scene-card-left" aria-hidden="true">
            <span className="auth-scene-card-icon"><Cpu size={17} strokeWidth={1.8} /></span>
            <span className="auth-scene-card-copy">
              <strong>Automação ativa</strong>
              <small>Agente em execução</small>
              <span className="auth-scene-meter"><i /></span>
            </span>
          </div>
          <div className="auth-scene-card auth-scene-card-right" aria-hidden="true">
            <span className="auth-scene-card-icon"><Activity size={17} strokeWidth={1.8} /></span>
            <span className="auth-scene-card-copy">
              <strong>Fluxo estável</strong>
              <small>Processamento contínuo</small>
              <span className="auth-scene-bars"><i /><i /><i /><i /><i /></span>
            </span>
          </div>
          <span className="auth-scene-spark auth-scene-spark-one" aria-hidden="true" />
          <span className="auth-scene-spark auth-scene-spark-two" aria-hidden="true" />
          <span className="auth-scene-spark auth-scene-spark-three" aria-hidden="true" />
          <div className="auth-worker">
            <Mascot look={look} mood={mood} />
            <div className="auth-bubble-wrap" aria-hidden="true">
              <div className="auth-bubble" data-tone={bubble.tone} key={`${bubble.tone}-${bubble.text}`}>
                <span className="auth-bubble-icon"><BubbleIcon size={15} strokeWidth={2} /></span>
                <span className="auth-bubble-text">{typedText}</span>
                <span className="auth-bubble-caret" />
              </div>
            </div>
          </div>
        </div>
        <CategoryBelt />
      </aside>
    </main>
  )
}