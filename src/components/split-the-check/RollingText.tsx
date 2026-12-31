import { useEffect, useRef, useState } from 'react'

type Roll = { from: string; epoch: number }

/**
 * Renders monospaced text where every changed character rolls vertically
 * like an odometer column, aligned from the right so digits keep their place.
 */
export function RollingText({ text, className }: { text: string; className?: string }) {
  const [rolls, setRolls] = useState<Record<number, Roll>>({})
  const prevRef = useRef(text)
  const epochRef = useRef(0)
  const timers = useRef<number[]>([])

  useEffect(() => {
    const prev = prevRef.current
    if (prev === text) return
    prevRef.current = text
    const epoch = ++epochRef.current
    const next: Record<number, Roll> = {}
    const n = Math.max(prev.length, text.length)
    for (let k = 1; k <= n; k++) {
      // compare from the right so the columns line up in a right-aligned field
      const a = prev[prev.length - k] ?? ''
      const b = text[text.length - k] ?? ''
      if (a !== b) next[k] = { from: a, epoch }
    }
    setRolls(next)
    const t = window.setTimeout(() => setRolls({}), 360)
    timers.current.push(t)
    return () => window.clearTimeout(t)
  }, [text])

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])

  const n = Math.max(text.length, prevRef.current.length)
  const cells = []
  for (let k = n; k >= 1; k--) {
    const ch = text[text.length - k] ?? ''
    const roll = rolls[k]
    cells.push(
      <span className="stc-roll-cell" key={k}>
        {roll ? (
          <>
            {roll.from && (
              <span className="stc-roll-char stc-roll-out" key={`o${roll.epoch}`}>
                {roll.from}
              </span>
            )}
            <span className="stc-roll-char stc-roll-in" key={`i${roll.epoch}`}>
              {ch || '\u00a0'}
            </span>
          </>
        ) : (
          <span className="stc-roll-char">{ch || '\u00a0'}</span>
        )}
      </span>,
    )
  }
  return <span className={`stc-roll ${className ?? ''}`}>{cells}</span>
}
