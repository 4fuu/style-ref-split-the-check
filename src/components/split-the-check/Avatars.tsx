import type { CSSProperties } from 'react'

const INK = '#171512'

const sticker = {
  stroke: '#FFFFFF',
  strokeWidth: 11.6,
  paintOrder: 'stroke' as const,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
}

const hairline = {
  fill: 'none',
  stroke: INK,
  strokeWidth: 3.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

function cloudPath(cx: number, cy: number, lobes: number, cuspR: number, peakR: number): string {
  const step = 360 / lobes
  const rad = (d: number) => (d * Math.PI) / 180
  const pt = (r: number, deg: number) => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))]
  const start = -90 - step / 2
  const first = pt(cuspR, start)
  const pts: string[] = [`M${first[0].toFixed(1)} ${first[1].toFixed(1)}`]
  for (let i = 0; i < lobes; i++) {
    const a1 = start + i * step
    const a2 = a1 + step
    const am = (a1 + a2) / 2
    const A = pt(cuspR, a1)
    const B = pt(cuspR, a2)
    const P = pt(peakR, am)
    const C = [2 * P[0] - 0.5 * (A[0] + B[0]), 2 * P[1] - 0.5 * (A[1] + B[1])]
    pts.push(`Q${C[0].toFixed(1)} ${C[1].toFixed(1)} ${B[0].toFixed(1)} ${B[1].toFixed(1)}`)
  }
  return pts.join(' ') + ' Z'
}

const CLOUD = cloudPath(56, 57.5, 8, 29.5, 36.5)

/** Purple cloud face */
export function YouFace(props: { style?: CSSProperties }) {
  const cloud = CLOUD
  return (
    <svg viewBox="0 0 112 112" style={props.style} aria-hidden="true">
      <g>
        <path d={cloud} fill="#B79CFD" {...sticker} />
        <path d={cloud} {...hairline} />
        <ellipse cx="45" cy="54" rx="4.1" ry="7.4" fill={INK} />
        <ellipse cx="67" cy="54" rx="4.1" ry="7.4" fill={INK} />
        <ellipse cx="33.5" cy="65.5" rx="5.8" ry="2.5" fill="#F4899B" transform="rotate(-10 33.5 65.5)" />
        <ellipse cx="78.5" cy="65.5" rx="5.8" ry="2.5" fill="#F4899B" transform="rotate(10 78.5 65.5)" />
        <path
          d="M39.5 66 C49 69.4 63 69.4 72.5 66 C71.5 81 65 88.6 56 88.6 C47 88.6 40.5 81 39.5 66 Z"
          fill={INK}
        />
      </g>
    </svg>
  )
}

/** Cream bunny */
export function MayaFace(props: { style?: CSSProperties }) {
  const bunny =
    'M33 53 C28 43 26 28 34 20 C41 13 49 26 51 46 C52.5 49.5 59.5 49.5 61 46 C63 26 70 13 78 20 C86 28 84 43 79 54 C86 59 89 70 85 80 C80 91 69 97 56 97 C43 97 32 91 27 80 C23 70 26 59 33 53 Z'
  return (
    <svg viewBox="0 0 112 112" style={props.style} aria-hidden="true">
      <g>
        <path d={bunny} fill="#F5ECDD" {...sticker} />
        <path d={bunny} {...hairline} />
        <ellipse cx="45" cy="68" rx="3.7" ry="7" fill={INK} />
        <ellipse cx="67" cy="68" rx="3.7" ry="7" fill={INK} />
        <path d="M52.2 75 Q56 72.8 59.8 75 Q57.8 79.6 56 80 Q54.2 79.6 52.2 75 Z" fill={INK} />
        <path
          d="M50.4 82 Q53.6 85.4 56 82.2 Q58.4 85.4 61.6 82"
          fill="none"
          stroke={INK}
          strokeWidth="2.9"
          strokeLinecap="round"
        />
        <ellipse cx="32.5" cy="82.5" rx="5" ry="2.6" fill="#F58792" />
        <ellipse cx="79.5" cy="82.5" rx="5" ry="2.6" fill="#F58792" />
      </g>
    </svg>
  )
}

/** Yellow flower with a winking face */
export function LeoFace(props: { style?: CSSProperties }) {
  const petals = Array.from({ length: 8 }, (_, i) => i * 45 + 7)
  return (
    <svg viewBox="0 0 112 112" style={props.style} aria-hidden="true">
      <g>
        {petals.map((deg) => (
          <g key={`w-${deg}`} transform={`rotate(${deg} 56 56)`}>
            <ellipse cx="56" cy="26.5" rx="8.8" ry="11" fill="#FFD43B" {...sticker} />
          </g>
        ))}
        {petals.map((deg) => (
          <g key={`p-${deg}`} transform={`rotate(${deg} 56 56)`}>
            <ellipse cx="56" cy="26.5" rx="8.8" ry="11" fill="#FFD43B" stroke={INK} strokeWidth="3.8" />
          </g>
        ))}
        <circle cx="56" cy="56" r="22.5" fill="#FBF4E4" stroke={INK} strokeWidth="3.8" />
        <ellipse cx="48" cy="52" rx="3.1" ry="6" fill={INK} />
        <path
          d="M61.5 53.5 Q66 47 71 53.5"
          fill="none"
          stroke={INK}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M45.5 62.5 Q56 73 66.5 62.5"
          fill="none"
          stroke={INK}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <ellipse cx="40.5" cy="62.5" rx="3.6" ry="2" fill="#F58792" />
        <ellipse cx="71.5" cy="62.5" rx="3.6" ry="2" fill="#F58792" />
      </g>
    </svg>
  )
}

/** Green frog */
export function SamFace(props: { style?: CSSProperties }) {
  const head =
    'M18 66 C15 52 24 44 31 42 C31 28 44 20 56 30 C68 20 81 28 81 42 C88 44 97 52 94 66 C92 82 76 92 56 92 C36 92 20 82 18 66 Z'
  return (
    <svg viewBox="0 0 112 112" style={props.style} aria-hidden="true">
      <g>
        <path d={head} fill="#7DDC4F" {...sticker} />
        <path d={head} {...hairline} />
        <circle cx="40.8" cy="44.5" r="11.2" fill="#FBF6EA" stroke={INK} strokeWidth="3.6" />
        <circle cx="71.2" cy="44.5" r="11.2" fill="#FBF6EA" stroke={INK} strokeWidth="3.6" />
        <circle cx="41.6" cy="45.8" r="5.5" fill={INK} />
        <circle cx="70.4" cy="45.8" r="5.5" fill={INK} />
        <circle cx="43.2" cy="44" r="1.4" fill="#FFFFFF" />
        <circle cx="72" cy="44" r="1.4" fill="#FFFFFF" />
        <ellipse cx="32.5" cy="56.5" rx="4.2" ry="2.4" fill="#F1656B" />
        <ellipse cx="79.5" cy="56.5" rx="4.2" ry="2.4" fill="#F1656B" />
        <path d="M29 65 Q56 84.5 83 65" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
      </g>
    </svg>
  )
}

/** Orange cat */
export function JoFace(props: { style?: CSSProperties }) {
  const head =
    'M28 46 L24 24 C23.5 19 28 17 32 19.5 L46 29 C52 28 62 28 68 29 L82 19.5 C86 17 90.5 19 90 24 L86 46 C93 54 93 71 84 79 C75 88 37 88 28 79 C21 71 21 54 28 46 Z'
  return (
    <svg viewBox="0 0 112 112" style={props.style} aria-hidden="true">
      <g>
        <path d={head} fill="#F57C2E" {...sticker} />
        <path d={head} {...hairline} />
        <path d="M50 31 L50 39 M56 29.5 L56 40 M62 31 L62 39" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="44" cy="56" rx="3.4" ry="5.8" fill={INK} />
        <ellipse cx="69" cy="56" rx="3.4" ry="5.8" fill={INK} />
        <ellipse cx="33.5" cy="64" rx="4.8" ry="2.5" fill="#F58B9B" />
        <ellipse cx="80.5" cy="64" rx="4.8" ry="2.5" fill="#F58B9B" />
        <path d="M52.6 62 Q56 60.6 59.4 62 Q58.2 66.4 56 66.8 Q53.8 66.4 52.6 62 Z" fill={INK} />
        <path
          d="M50.2 69.5 Q53.8 73 56 69.8 Q58.2 73 61.8 69.5"
          fill="none"
          stroke={INK}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path d="M20 57.5 L34 59 M20 64.5 L34 63" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        <path d="M92 57.5 L78 59 M92 64.5 L78 63" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </svg>
  )
}

type BuiltInId = 'you' | 'maya' | 'leo' | 'sam' | 'jo'

export const builtInAvatars: Record<
  BuiltInId,
  { face: (props: { style?: CSSProperties }) => React.JSX.Element; bg: string; radius: string; tilt: number }
> = {
  you: {
    face: YouFace,
    bg: '#F4743D',
    radius: '29% 25% 30% 27% / 27% 29.5% 25% 30%',
    tilt: -1.6,
  },
  maya: {
    face: MayaFace,
    bg: '#9FE051',
    radius: '27% 29.5% 25% 28% / 29% 25% 29% 27%',
    tilt: -1.2,
  },
  leo: {
    face: LeoFace,
    bg: '#FF8BC4',
    radius: '29.5% 25% 28% 27% / 25% 29.5% 27% 29%',
    tilt: 0.8,
  },
  sam: {
    face: SamFace,
    bg: '#B69CFD',
    radius: '28% 29% 27% 29.5% / 29% 27% 29.5% 25%',
    tilt: -1.0,
  },
  jo: {
    face: JoFace,
    bg: '#57B2FC',
    radius: '25% 30% 28% 27% / 29.5% 27% 28% 28%',
    tilt: -1.4,
  },
}
