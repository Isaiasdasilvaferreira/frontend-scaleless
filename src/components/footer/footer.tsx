import {
  Instagram,
  Linkedin,
  Youtube,
} from 'lucide-react'
import Logo from '../logo/logo'
import './footer.css'

interface Props {
  onNavigate: () => void
}

function DiscordIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="17"
      height="17"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.317 4.3698a19.7913 19.7913 0 0 0-4.8851-1.5152.0741.0741 0 0 0-.0785.0371c-.211.3753-.4451.8648-.6086 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1635-.393-.4061-.8742-.6265-1.2495a.077.077 0 0 0-.0785-.037 19.7363 19.7363 0 0 0-4.8852 1.515.069.069 0 0 0-.0321.0277C.5334 9.0468-.32 13.5799.0992 18.056a.0824.0824 0 0 0 .0312.0561 19.9 19.9 0 0 0 5.993 3.028.0777.0777 0 0 0 .0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 0 0-.0416-.1057 13.13 13.13 0 0 1-1.872-.892.077.077 0 0 1-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 0 1 .0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 0 1 .0785.0095c.12.099.246.198.3728.2924a.077.077 0 0 1-.0066.1276c-.599.3518-1.22.6493-1.872.892a.077.077 0 0 0-.0406.1066c.3604.698.771 1.3628 1.225 1.9933a.076.076 0 0 0 .0842.0286 19.876 19.876 0 0 0 6.002-3.028.077.077 0 0 0 .0312-.0552c.5004-5.177-.8382-9.6739-3.5485-13.659a.061.061 0 0 0-.0312-.0296zM8.02 15.331c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.1569-2.4189 1.2108 0 2.1755 1.0952 2.1569 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.1569-2.4189 1.2108 0 2.1755 1.0952 2.1569 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189z" />
    </svg>
  )
}

export default function Footer({ onNavigate }: Props) {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-main">
          <div className="footer-brand-area">
            <button
              className="footer-brand"
              type="button"
              onClick={onNavigate}
              aria-label="ScaleLess, voltar ao marketplace"
            >
              <Logo size={27} />
              <span>ScaleLess</span>
            </button>

            <p className="footer-description">
              Descubra agentes de inteligência artificial e encontre
              soluções para diferentes necessidades.
            </p>
          </div>

          <div className="footer-social-area">
            <span className="footer-social-title">Redes sociais</span>

            <div className="footer-socials">
              <a href="#" aria-label="Instagram" title="Instagram">
                <Instagram size={17} strokeWidth={1.8} />
              </a>

              <a href="#" aria-label="LinkedIn" title="LinkedIn">
                <Linkedin size={17} strokeWidth={1.8} />
              </a>

              <a href="#" aria-label="Discord" title="Discord">
                <DiscordIcon />
              </a>

              <a href="#" aria-label="YouTube" title="YouTube">
                <Youtube size={17} strokeWidth={1.8} />
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © 2026 ScaleLess. Todos os direitos reservados.
          </span>

          <span className="footer-bottom-brand">
            ScaleLess
          </span>
        </div>
      </div>
    </footer>
  )
}