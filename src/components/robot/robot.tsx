import './robot.css'

interface Props { variant?: number; accent?: string; size?: number }

export default function Robot({ variant = 0, accent = '#ff5500', size = 110 }: Props) {
  const eyes = variant % 4
  const antenna = variant % 3
  const delay = `-${((variant * 0.7) % 3).toFixed(1)}s`

  return (
    <svg className="robot" viewBox="0 0 120 120" width={size} height={size} style={{ color: accent, ['--d' as string]: delay }} aria-hidden="true">
      <ellipse className="r-shadow" cx="60" cy="113" rx="26" ry="4" fill="currentColor" opacity=".18" />
      <g className="r-float">
        <g className="r-antenna">
          {antenna === 0 && (<><line x1="60" y1="25" x2="60" y2="15" stroke="var(--rb-edge)" strokeWidth="3" strokeLinecap="round" /><circle className="r-pulse" cx="60" cy="10" r="4.5" fill="currentColor" /></>)}
          {antenna === 1 && (<>
            <line x1="48" y1="26" x2="42" y2="14" stroke="var(--rb-edge)" strokeWidth="3" strokeLinecap="round" /><circle className="r-pulse" cx="41" cy="11" r="3.5" fill="currentColor" />
            <line x1="72" y1="26" x2="78" y2="14" stroke="var(--rb-edge)" strokeWidth="3" strokeLinecap="round" /><circle className="r-pulse" cx="79" cy="11" r="3.5" fill="currentColor" />
          </>)}
          {antenna === 2 && <ellipse className="r-pulse" cx="60" cy="18" rx="17" ry="4.5" fill="none" stroke="currentColor" strokeWidth="2.5" />}
        </g>

        <rect className="r-ear" x="21" y="42" width="9" height="20" rx="4" fill="currentColor" />
        <rect className="r-ear r-ear-b" x="90" y="42" width="9" height="20" rx="4" fill="currentColor" />
        <rect x="28" y="24" width="64" height="50" rx="17" fill="var(--rb-body)" stroke="var(--rb-edge)" strokeWidth="2" />
        <rect x="36" y="33" width="48" height="32" rx="11" fill="var(--rb-screen)" />

        <g className="r-look"><g className="r-eyes" fill="currentColor">
          {eyes === 0 && (<><circle cx="50" cy="48" r="4.5" /><circle cx="70" cy="48" r="4.5" /></>)}
          {eyes === 1 && (<><rect x="45" y="42" width="10" height="12" rx="4" /><rect x="65" y="42" width="10" height="12" rx="4" /></>)}
          {eyes === 2 && (<><rect x="43" y="46" width="14" height="5" rx="2.5" /><rect x="63" y="46" width="14" height="5" rx="2.5" /></>)}
          {eyes === 3 && <path d="M45 52q5-9 10 0M65 52q5-9 10 0" stroke="currentColor" strokeWidth="3.5" fill="none" strokeLinecap="round" />}
        </g></g>
        <path d="M54 58q6 4 12 0" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity=".65" />

        <rect x="41" y="78" width="38" height="25" rx="10" fill="var(--rb-body)" stroke="var(--rb-edge)" strokeWidth="2" />
        <rect className="r-arm" x="31" y="82" width="7" height="16" rx="3.5" fill="var(--rb-edge)" />
        <rect className="r-arm r-arm-b" x="82" y="82" width="7" height="16" rx="3.5" fill="var(--rb-edge)" />
        <circle className="r-pulse" cx="60" cy="90" r="4" fill="currentColor" />
        <rect x="52" y="97" width="16" height="2.5" rx="1.25" fill="var(--rb-edge)" />
      </g>
    </svg>
  )
}
