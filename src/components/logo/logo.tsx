import logo from '../../assets/logo.png'
import './logo.css'

export default function Logo({ size = 32 }: { size?: number }) {
  return <img src={logo} width={size} height={size} alt="" aria-hidden="true" className="scaleless-logo" />
}
