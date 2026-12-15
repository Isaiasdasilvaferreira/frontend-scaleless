
import { LayoutDashboard, LogIn, Moon, Sun, UserPlus } from 'lucide-react'
import Logo from '../logo/logo'
import './navbar.css'

interface Props {
  theme: 'light' | 'dark'
  onToggleTheme: () => void
  onNavigate: (page: 'marketplace' | 'login' | 'signup' | 'workspace') => void
  isAuthenticated?: boolean
}

export default function Navbar({ theme, onToggleTheme, onNavigate, isAuthenticated = false }: Props) {
  return (
    <header className="header">
      <div className="container header-inner">
        <button
          type="button"
          className="brand brand-button"
          onClick={() => onNavigate('marketplace')}
          aria-label="ScaleLess, página inicial"
        >
          <Logo size={34} />
          <span className="brand-name">ScaleLess</span>
        </button>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn theme-button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark'
                ? 'Ativar modo claro'
                : 'Ativar modo escuro'
            }
            title={
              theme === 'dark'
                ? 'Ativar modo claro'
                : 'Ativar modo escuro'
            }
          >
            {theme === 'dark' ? (
              <Sun size={18} strokeWidth={1.8} />
            ) : (
              <Moon size={18} strokeWidth={1.8} />
            )}
          </button>

          {isAuthenticated ? (
            <button
              type="button"
              className="btn btn-brand header-signup"
              onClick={() => onNavigate('workspace')}
            >
              <LayoutDashboard size={15} strokeWidth={1.9} />
              <span>Workspace</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-line header-login"
                onClick={() => onNavigate('login')}
              >
                <LogIn size={15} strokeWidth={1.9} />
                <span>Entrar</span>
              </button>

              <button
                type="button"
                className="btn btn-brand header-signup"
                onClick={() => onNavigate('signup')}
              >
                <UserPlus size={15} strokeWidth={1.9} />
                <span>Criar conta</span>
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}