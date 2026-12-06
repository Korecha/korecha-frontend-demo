import type { CSSProperties, ReactNode } from 'react'

/** One wavelength is 720 units. Two copies fill the 1440 viewBox so a -50% slide loops. */
function wavePath(baseline: number, amplitude: number) {
  const crest = (start: number) =>
    `C${start + 90} ${baseline - amplitude} ${start + 270} ${baseline - amplitude} ${start + 360} ${baseline} C${start + 450} ${baseline + amplitude} ${start + 630} ${baseline + amplitude} ${start + 720} ${baseline}`
  return `M0 ${baseline} ${crest(0)} ${crest(720)} L1440 220 L0 220 Z`
}

function WaveBand({
  swell,
  color,
  foam,
  duration,
  delay,
  baseline,
  amplitude,
  className,
}: {
  swell: string
  color: string
  foam?: string
  duration: string
  delay: string
  baseline: number
  amplitude: number
  className: string
}) {
  const d = wavePath(baseline, amplitude)
  const style = {
    '--ocean-duration': duration,
    '--ocean-delay': delay,
  } as CSSProperties

  return (
    <div className={`pointer-events-none absolute inset-x-0 ${swell} ${className}`} aria-hidden>
      <svg className="ocean-wave" viewBox="0 0 1440 220" preserveAspectRatio="none" style={style}>
        <path d={d} fill={color} />
        {foam && (
          <path
            d={d.replace(/ L1440 220 L0 220 Z$/, '')}
            fill="none"
            stroke={foam}
            strokeWidth="2.5"
          />
        )}
      </svg>
    </div>
  )
}

export function OceanBackdrop({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="ocean-sky pointer-events-none absolute inset-0" aria-hidden />
      <WaveBand
        swell="ocean-swell-back"
        className="bottom-[18%] h-[34%]"
        color="rgba(186, 230, 253, 0.55)"
        duration="28s"
        delay="-6s"
        baseline={78}
        amplitude={22}
      />
      <WaveBand
        swell="ocean-swell-mid"
        className="bottom-[6%] h-[32%]"
        color="rgba(56, 149, 211, 0.55)"
        foam="rgba(255, 255, 255, 0.45)"
        duration="20s"
        delay="-3s"
        baseline={86}
        amplitude={28}
      />
      <WaveBand
        swell="ocean-swell-front"
        className="bottom-0 h-[28%]"
        color="rgba(12, 61, 122, 0.72)"
        foam="rgba(255, 255, 255, 0.55)"
        duration="14s"
        delay="0s"
        baseline={96}
        amplitude={24}
      />
      <div className="relative z-10">{children}</div>
    </div>
  )
}
