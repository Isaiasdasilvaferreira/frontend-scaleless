
import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import scaleLessLogo from '../../assets/logo.png'
import './hero.css'

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

interface Provider {
  id: string
  name: string
  logo: string
  darkLogo?: string
  lightLogo?: string
}

const getDarkTheme = () => {
  if (typeof document === 'undefined') return false

  const root = document.documentElement
  const body = document.body
  const elements = [root, body]

  for (const element of elements) {
    const theme = element.getAttribute('data-theme')
      || element.getAttribute('data-mode')

    if (theme === 'dark') return true
    if (theme === 'light') return false
  }

  for (const element of elements) {
    const classes = element.classList

    if (
      classes.contains('dark') ||
      classes.contains('dark-mode') ||
      classes.contains('theme-dark')
    ) {
      return true
    }

    if (
      classes.contains('light') ||
      classes.contains('light-mode') ||
      classes.contains('theme-light')
    ) {
      return false
    }
  }

  const surface = getComputedStyle(root)
    .getPropertyValue('--surface')
    .trim()

  const color = surface.match(/^#([0-9a-f]{3,8})$/i)

  if (color) {
    let hex = color[1]

    if (hex.length === 3 || hex.length === 4) {
      hex = hex.slice(0, 3).split('').map((value) => value + value).join('')
    }

    if (hex.length === 6 || hex.length === 8) {
      const red = parseInt(hex.slice(0, 2), 16)
      const green = parseInt(hex.slice(2, 4), 16)
      const blue = parseInt(hex.slice(4, 6), 16)

      const luminance = (
        0.2126 * red +
        0.7152 * green +
        0.0722 * blue
      ) / 255

      return luminance < 0.5
    }
  }

  const rgb = surface.match(
    /rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/
  )

  if (rgb) {
    const luminance = (
      0.2126 * Number(rgb[1]) +
      0.7152 * Number(rgb[2]) +
      0.0722 * Number(rgb[3])
    ) / 255

    return luminance < 0.5
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

const providers: Provider[] = [
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    logo: 'https://thesvg.org/icons/openai/default.svg',
    darkLogo: 'https://thesvg.org/icons/openai/dark.svg',
    lightLogo: 'https://thesvg.org/icons/openai/default.svg',
  },
  {
    id: 'claude',
    name: 'Claude',
    logo: 'https://cdn.simpleicons.org/claude/D97757',
  },
  {
    id: 'gemini',
    name: 'Gemini',
    logo: 'https://cdn.simpleicons.org/googlegemini/4285F4',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    logo: 'https://cdn.simpleicons.org/deepseek/4D6BFE',
  },
  {
    id: 'grok',
    name: 'Grok',
    logo: 'https://thesvg.org/icons/grok/light.svg',
    darkLogo: 'https://thesvg.org/icons/grok/dark.svg',
    lightLogo: 'https://thesvg.org/icons/grok/light.svg',
  },
  {
    id: 'muse',
    name: 'Muse',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/8/88/Muse_icon.svg',
  },
]

const networkPaths = [
  {
    id: 'chatgpt',
    normal: 'M 190 62 C 350 62 440 200 600 200',
    raised: 'M 190 55 C 350 55 440 200 600 200',
  },
  {
    id: 'claude',
    normal: 'M 90 188 C 250 188 430 200 600 200',
    raised: 'M 90 181 C 250 181 430 200 600 200',
  },
  {
    id: 'gemini',
    normal: 'M 190 314 C 350 314 440 200 600 200',
    raised: 'M 190 307 C 350 307 440 200 600 200',
  },
  {
    id: 'deepseek',
    normal: 'M 1010 62 C 850 62 760 200 600 200',
    raised: 'M 1010 55 C 850 55 760 200 600 200',
  },
  {
    id: 'grok',
    normal: 'M 1110 188 C 950 188 770 200 600 200',
    raised: 'M 1110 181 C 950 181 770 200 600 200',
  },
  {
    id: 'muse',
    normal: 'M 1010 314 C 850 314 760 200 600 200',
    raised: 'M 1010 307 C 850 307 760 200 600 200',
  },
]

function AnimatedConnection({
  path,
  index,
  reducedMotion,
  isFlow = false,
}: {
  path: (typeof networkPaths)[number]
  index: number
  reducedMotion: boolean
  isFlow?: boolean
}) {
  const delay = index * -0.65

  return (
    <path
      className={isFlow ? `flow-${index + 1}` : undefined}
      d={path.normal}
    >
      {!reducedMotion && (
        <animate
          attributeName="d"
          values={`${path.normal};${path.raised};${path.normal}`}
          keyTimes="0;0.5;1"
          keySplines="0.42 0 0.58 1;0.42 0 0.58 1"
          calcMode="spline"
          dur="4.4s"
          begin={`${delay}s`}
          repeatCount="indefinite"
        />
      )}
    </path>
  )
}

function NetworkShowcase() {
  const [logoFailed, setLogoFailed] = useState(false)
  const [reducedMotion] = useState(prefersReducedMotion)
  const [isDark, setIsDark] = useState(getDarkTheme)

  useEffect(() => {
    const updateTheme = () => {
      setIsDark(getDarkTheme())
    }

    const observer = new MutationObserver(updateTheme)

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme', 'data-mode', 'style'],
    })

    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['class', 'data-theme', 'data-mode', 'style'],
    })

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

    mediaQuery.addEventListener('change', updateTheme)

    return () => {
      observer.disconnect()
      mediaQuery.removeEventListener('change', updateTheme)
    }
  }, [])

  return (
    <div className="network-card">
      <header className="hero-heading">
        <div className="hero-heading-content">
          <h1>
            <span className="hero-title-line">
              <span className="hero-title-line-inner">
                Encontre <span className="hero-title-accent">agentes</span>
              </span>
            </span>

            <span className="hero-title-line">
              <span className="hero-title-line-inner hero-title-line-second">
                para as tarefas do dia a dia.
              </span>
            </span>
          </h1>

          <p>
            Veja opções para atendimento, vendas, criação e desenvolvimento.
            Abra cada agente para conhecer suas funções e exemplos de uso.
          </p>
        </div>
      </header>

      <div className="network-stage">
        <svg
          className="network-lines"
          viewBox="0 0 1200 400"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <g className="network-tracks">
            {networkPaths.map((path, index) => (
              <AnimatedConnection
                key={path.id}
                path={path}
                index={index}
                reducedMotion={reducedMotion}
              />
            ))}
          </g>

          <g className="network-flows">
            {networkPaths.map((path, index) => (
              <AnimatedConnection
                key={path.id}
                path={path}
                index={index}
                reducedMotion={reducedMotion}
                isFlow
              />
            ))}
          </g>
        </svg>

        <div className="network-hub">
          {!logoFailed ? (
            <img
              src={scaleLessLogo}
              alt="ScaleLess"
              onError={() => setLogoFailed(true)}
            />
          ) : (
            <span>ScaleLess</span>
          )}
        </div>

        {providers.map((provider, index) => {
          const delay = index * -0.65

          const logo = isDark
            ? provider.darkLogo ?? provider.logo
            : provider.lightLogo ?? provider.logo

          return (
            <div
              key={provider.id}
              className={`provider-node provider-node--${provider.id}`}
              style={{ '--float-delay': `${delay}s` } as CSSProperties}
            >
              <div className="provider-logo">
                <img
                  src={logo}
                  alt={`${provider.name} logo`}
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <span>{provider.name}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function Hero() {
  return (
    <section className="hero">
      <NetworkShowcase />
    </section>
  )
}