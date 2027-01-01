import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { RollingText } from './RollingText'
import { builtInAvatars, JoFace, LeoFace, MayaFace, SamFace, YouFace } from './Avatars'
import './SplitTheCheck.css'

export type SplitPerson = {
  id: string
  name: string
  /** Custom character artwork rendered over the colored tile. */
  avatar?: ReactNode
  /** Tile color for custom people (built-in characters bring their own). */
  color?: string
}

export type SplitShare = { person: SplitPerson; cents: number }

export type SplitTheCheckProps = {
  people?: SplitPerson[]
  /** Total in dollars; used as the initial value. */
  amount?: number
  currency?: string
  onSplit?: (result: { totalCents: number; shares: SplitShare[] }) => void
  onEditSplit?: () => void
  onChange?: (result: { totalCents: number; selected: string[] }) => void
  /** Loop the measured reference timeline (toggle people, split, edit, retype the total). */
  autoplay?: boolean
  /** Fired on any real pointer or typing interaction; the demo page uses it to stop autoplay. */
  onUserInteract?: () => void
  className?: string
  style?: CSSProperties
}

export type SplitTheCheckHandle = {
  toggle: (id: string) => void
  select: (ids: string[]) => void
  split: () => void
  editSplit: () => void
  editAmount: (editing: boolean) => void
  setAmount: (totalCents: number) => void
  reset: () => void
  state: () => { mode: 'select' | 'receipt'; selected: string[]; totalCents: number; editing: boolean }
}

const DEFAULT_PEOPLE: SplitPerson[] = [
  { id: 'you', name: 'You' },
  { id: 'maya', name: 'Maya' },
  { id: 'leo', name: 'Leo' },
  { id: 'sam', name: 'Sam' },
  { id: 'jo', name: 'Jo' },
]

const BUILTIN_FACES: Record<string, (props: { style?: CSSProperties }) => ReactNode> = {
  you: YouFace,
  maya: MayaFace,
  leo: LeoFace,
  sam: SamFace,
  jo: JoFace,
}

const FALLBACK_COLORS = ['#F4743D', '#9FE051', '#FF8BC4', '#B69CFD', '#57B2FC', '#FFC93C', '#4FC7C1']

const PAPER_W = 324
const TEETH = 36
const TOOTH_DEPTH = 5.5
const ROW_PITCH = 40
const ROW_1_TOP = 88.6
const TEAR_BASE = 210.75 // paper height to tear start for a one-row receipt
const SELECT_TEAR_TOP = 326.5
const SLOT_INSET = 7.5 // paper starts inside the dispenser slot
const MORPH_MS = 500

const amountLabel = (cents: number) => (cents / 100).toFixed(2)

function computeShares(totalCents: number, people: SplitPerson[]): { person: SplitPerson; cents: number }[] {
  let prev = 0
  return people.map((person, i) => {
    const cumulative = Math.round((totalCents * (i + 1)) / people.length)
    const cents = cumulative - prev
    prev = cumulative
    return { person, cents }
  })
}

const tearPolygon = (() => {
  const pts: string[] = ['0px 0px', '100% 0px', '100% 100%']
  const pitch = PAPER_W / TEETH
  for (let i = TEETH - 1; i >= 0; i--) {
    const valleyX = i * pitch + pitch / 2
    const tipX = i * pitch
    pts.push(`${valleyX}px calc(100% - ${TOOTH_DEPTH}px)`)
    pts.push(`${tipX}px 100%`)
  }
  pts.push(`0px calc(100% - ${TOOTH_DEPTH / 2}px)`)
  return `polygon(${pts.join(',')})`
})()

type Rect = { x: number; y: number; w: number; h: number }
type Phase = 'idle' | 'toReceipt' | 'toSelect'
type Mode = 'select' | 'receipt'
type Fly = { id: string; from: Rect; to: Rect; moved: boolean }

function AvatarFace({ person }: { person: SplitPerson }) {
  if (person.avatar) return <>{person.avatar}</>
  const face = BUILTIN_FACES[person.id]
  if (face) {
    const Face = face
    return (
      <Face
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />
    )
  }
  return <span className="stc-fallback-initial">{person.name.slice(0, 1).toUpperCase()}</span>
}

function AvatarTile({
  person,
  index,
  className,
  slotId,
  ...rest
}: {
  person: SplitPerson
  index: number
  className?: string
  slotId?: string
} & React.HTMLAttributes<HTMLSpanElement>) {
  const builtin = builtInAvatars[person.id as keyof typeof builtInAvatars]
  const bg = builtin?.bg ?? person.color ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length]
  const radius = builtin?.radius ?? '29% 25% 30% 27% / 27% 29.5% 25% 30%'
  const tilt = builtin?.tilt ?? ((index % 3) - 1) * 0.9
  return (
    <span
      className={`stc-tile ${className ?? ''}`}
      data-slot={slotId ?? person.id}
      style={{ background: bg, borderRadius: radius, transform: `rotate(${tilt}deg)` }}
      {...rest}
    >
      <AvatarFace person={person} />
    </span>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M6.2 12.6 L10.4 16.6 L17.8 8.2"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 6.5 V17.5 M6.5 12 H17.5" stroke="#1d1b1b" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function Badge({ selected, className }: { selected: boolean; className?: string }) {
  return (
    <span className={`stc-badge ${className ?? ''}`} data-selected={selected} aria-hidden="true">
      <span className="stc-badge-check">
        <CheckIcon />
      </span>
      <span className="stc-badge-plus">
        <PlusIcon />
      </span>
    </span>
  )
}

export const SplitTheCheck = forwardRef<SplitTheCheckHandle, SplitTheCheckProps>(function SplitTheCheck(
  {
    people = DEFAULT_PEOPLE,
    amount = 200,
    currency = '$',
    onSplit,
    onEditSplit,
    onChange,
    autoplay = false,
    onUserInteract,
    className,
    style,
  }: SplitTheCheckProps,
  ref,
) {
  const [totalCents, setTotalCents] = useState(() => Math.round(amount * 100))
  const [selected, setSelected] = useState<string[]>(() => people.map((p) => p.id))
  const [mode, setMode] = useState<Mode>('select')
  const [phase, setPhase] = useState<Phase>('idle')
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [flies, setFlies] = useState<Fly[]>([])
  const [pressing, setPressing] = useState(false)

  const rootRef = useRef<HTMLDivElement>(null)
  const paperRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const fromRef = useRef<Map<string, Rect>>(new Map())
  const timers = useRef<number[]>([])
  const epochRef = useRef(0)
  const amountCents = Math.round(amount * 100)

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])

  useEffect(() => {
    setTotalCents(Math.round(amount * 100))
  }, [amount])

  useEffect(() => {
    const ids = new Set(people.map((p) => p.id))
    setSelected((prev) => {
      const kept = prev.filter((id) => ids.has(id))
      return kept.length === prev.length ? prev : kept
    })
  }, [people])

  useEffect(() => {
    if (editing) {
      const el = inputRef.current
      if (el) {
        el.focus({ preventScroll: true })
        requestAnimationFrame(() => {
          try {
            el.select()
          } catch {
            /* noop */
          }
        })
      }
    }
  }, [editing])

  const selectedPeople = useMemo(
    () => people.filter((p) => selected.includes(p.id)),
    [people, selected],
  )

  const shares = useMemo(() => computeShares(totalCents, selectedPeople), [totalCents, selectedPeople])

  const youPayCents = useMemo(() => {
    if (selectedPeople.length === 0) return totalCents
    const you = shares.find((s) => s.person.id === 'you')
    if (you) return you.cents
    return shares[0]?.cents ?? 0
  }, [shares, selectedPeople, totalCents])

  const paperHeight =
    (mode === 'receipt' || phase === 'toReceipt'
      ? TEAR_BASE + Math.max(0, selectedPeople.length - 1) * ROW_PITCH + TOOTH_DEPTH
      : SELECT_TEAR_TOP + TOOTH_DEPTH) + SLOT_INSET

  const emitChange = useCallback(
    (cents: number, sel: string[]) => {
      onChange?.({ totalCents: cents, selected: sel })
    },
    [onChange],
  )

  const measure = useCallback((layer: 'select' | 'receipt'): Map<string, Rect> => {
    const map = new Map<string, Rect>()
    const paper = paperRef.current
    const root = rootRef.current
    if (!paper || !root) return map
    // Suspend entrance/press transforms for one synchronous measurement so slots are read as
    // their plain layout boxes. The attribute is removed before the browser paints.
    root.dataset.measuring = 'true'
    const p = paper.getBoundingClientRect()
    root.querySelectorAll<HTMLElement>(`[data-layer="${layer}"] [data-slot]`).forEach((el) => {
      const r = el.getBoundingClientRect()
      map.set(el.dataset.slot!, {
        x: r.left - p.left,
        y: r.top - p.top,
        w: r.width,
        h: r.height,
      })
    })
    delete root.dataset.measuring
    return map
  }, [])

  const captureCurrent = useCallback(
    (fallbackLayer: 'select' | 'receipt'): Map<string, Rect> => {
      const map = measure(fallbackLayer)
      const paper = paperRef.current
      const root = rootRef.current
      if (!paper || !root) return map
      const p = paper.getBoundingClientRect()
      root.querySelectorAll<HTMLElement>('.stc-fly').forEach((el) => {
        const id = el.dataset.flyId
        if (!id) return
        const r = el.getBoundingClientRect()
        map.set(id, { x: r.left - p.left, y: r.top - p.top, w: r.width, h: r.height })
      })
      return map
    },
    [measure],
  )

  const startMorph = useCallback((nextMode: Mode, from: Map<string, Rect>) => {
    fromRef.current = from
    // Drop the previous flight before switching phase so a fresh flying layer can mount at the
    // captured mid-air rects; the layout effect below then measures targets and relaunches it.
    setFlies([])
    setMode(nextMode)
    setPhase(nextMode === 'receipt' ? 'toReceipt' : 'toSelect')
    const epoch = ++epochRef.current
    const t = window.setTimeout(() => {
      if (epochRef.current !== epoch) return
      setPhase('idle')
      setFlies([])
    }, MORPH_MS)
    timers.current.push(t)
  }, [])

  useLayoutEffect(() => {
    if (phase === 'idle') return
    const epoch = epochRef.current
    const targetLayer = phase === 'toReceipt' ? 'receipt' : 'select'
    const targets = measure(targetLayer)
    const from = fromRef.current
    const next: Fly[] = []
    from.forEach((rect, id) => {
      const to = targets.get(id)
      if (to) next.push({ id, from: rect, to, moved: false })
    })
    setFlies(next)
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (epochRef.current !== epoch) return
        setFlies((f) => f.map((item) => ({ ...item, moved: true })))
      })
    })
    return () => cancelAnimationFrame(raf)
  }, [phase, measure])

  const toggle = useCallback(
    (id: string) => {
      if (mode !== 'select') return
      setSelected((prev) => {
        const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev.filter((x) => x !== id), id]
        // keep the canonical people order
        const ordered = people.map((p) => p.id).filter((pid) => next.includes(pid))
        emitChange(totalCents, ordered)
        return ordered
      })
    },
    [mode, people, totalCents, emitChange],
  )

  const startEditing = useCallback(() => {
    if (mode !== 'select') return
    setDraft(amountLabel(totalCents))
    setEditing(true)
  }, [mode, totalCents])

  const finishEditing = useCallback(() => {
    setEditing(false)
    setDraft('')
  }, [])

  const setSelectedIds = useCallback(
    (ids: string[]) => {
      const ordered = people.map((p) => p.id).filter((pid) => ids.includes(pid))
      setSelected(ordered)
      emitChange(totalCents, ordered)
    },
    [people, totalCents, emitChange],
  )

  const setAmountCents = useCallback(
    (cents: number) => {
      const safe = Math.max(0, Math.round(cents))
      setTotalCents(safe)
      setDraft((d) => (d === '' ? d : amountLabel(safe)))
      emitChange(safe, selected)
    },
    [selected, emitChange],
  )

  const resetState = useCallback(() => {
    epochRef.current++
    setFlies([])
    setPhase('idle')
    setMode('select')
    setEditing(false)
    setDraft('')
    setPressing(false)
    const all = people.map((p) => p.id)
    setSelected(all)
    setTotalCents(amountCents)
    emitChange(amountCents, all)
  }, [people, amountCents, emitChange])

  const notifyUser = useCallback(() => onUserInteract?.(), [onUserInteract])

  const onDraftChange = (value: string) => {
    if (!/^\d{0,9}(\.\d{0,2})?$/.test(value)) return
    setDraft(value)
    const num = parseFloat(value)
    const cents = Number.isFinite(num) ? Math.round(num * 100) : 0
    setTotalCents(cents)
    emitChange(cents, selected)
  }

  const goReceipt = useCallback(() => {
    if (mode !== 'select' || selectedPeople.length < 2) return
    const from = captureCurrent('select')
    startMorph('receipt', from)
    onSplit?.({ totalCents, shares })
  }, [mode, selectedPeople.length, captureCurrent, startMorph, onSplit, totalCents, shares])

  const goSelect = useCallback(() => {
    if (mode !== 'receipt') return
    const from = captureCurrent('receipt')
    startMorph('select', from)
    onEditSplit?.()
  }, [mode, captureCurrent, startMorph, onEditSplit])

  const showSelect = mode === 'select' || phase === 'toSelect'
  const showReceipt = mode === 'receipt' || phase === 'toReceipt'
  const flyingIds = new Set(flies.map((f) => f.id))
  const canSplit = selectedPeople.length >= 2

  const buttonTop =
    (mode === 'receipt' || phase === 'toReceipt'
      ? 134.5 + Math.max(0, selectedPeople.length - 1) * ROW_PITCH + 16.5
      : 262.5) + SLOT_INSET
  const buttonHeight = mode === 'receipt' || phase === 'toReceipt' ? 40 : 41.5
  const divider2Top =
    (mode === 'receipt' || phase === 'toReceipt'
      ? 134.5 + Math.max(0, selectedPeople.length - 1) * ROW_PITCH
      : 203.5) + SLOT_INSET

  const rootStyle = {
    ...style,
    ['--stc-tear' as string]: tearPolygon,
  } as CSSProperties

  const liveRef = useRef({
    toggle,
    goReceipt,
    goSelect,
    startEditing,
    finishEditing,
    setAmountCents,
    resetState,
    setSelectedIds,
    mode,
    selected,
    totalCents,
    editing,
  })
  liveRef.current = {
    toggle,
    goReceipt,
    goSelect,
    startEditing,
    finishEditing,
    setAmountCents,
    resetState,
    setSelectedIds,
    mode,
    selected,
    totalCents,
    editing,
  }

  useImperativeHandle(
    ref,
    () => ({
      toggle: (id: string) => liveRef.current.toggle(id),
      select: (ids: string[]) => liveRef.current.setSelectedIds(ids),
      split: () => liveRef.current.goReceipt(),
      editSplit: () => liveRef.current.goSelect(),
      editAmount: (editingNow: boolean) => {
        const live = liveRef.current
        if (editingNow) live.startEditing()
        else live.finishEditing()
      },
      setAmount: (cents: number) => liveRef.current.setAmountCents(cents),
      reset: () => liveRef.current.resetState(),
      state: () => {
        const live = liveRef.current
        return { mode: live.mode, selected: live.selected, totalCents: live.totalCents, editing: live.editing }
      },
    }),
    [],
  )

  useEffect(() => {
    if (!autoplay) return
    let cancelled = false
    const scheduled: number[] = []
    const at = (sec: number, fn: () => void) => {
      scheduled.push(
        window.setTimeout(() => {
          if (!cancelled) fn()
        }, sec * 1000),
      )
    }
    const runLoop = () => {
      if (cancelled) return
      const act = (sec: number, fn: (live: typeof liveRef.current) => void) => {
        at(sec, () => fn(liveRef.current))
      }
      liveRef.current.resetState()
      act(2.35, (live) => live.toggle('maya'))
      act(2.8, (live) => live.toggle('leo'))
      act(3.15, (live) => live.toggle('sam'))
      act(3.85, (live) => live.toggle('jo'))
      act(4.85, (live) => live.toggle('sam'))
      act(5.2, (live) => live.toggle('jo'))
      act(6.5, (live) => live.goReceipt())
      act(8.1, (live) => live.goSelect())
      act(9.0, (live) => live.toggle('maya'))
      act(9.5, (live) => live.toggle('leo'))
      act(10.0, (live) => live.goReceipt())
      act(12.85, (live) => live.goSelect())
      act(14.5, (live) => live.startEditing())
      act(15.2, (live) => live.setAmountCents(230000))
      act(18.15, (live) => live.finishEditing())
      act(20.1, (live) => live.goReceipt())
      act(22.4, () => runLoop())
    }
    runLoop()
    return () => {
      cancelled = true
      scheduled.forEach((id) => window.clearTimeout(id))
    }
  }, [autoplay])

  return (
    <div
      ref={rootRef}
      className={`stc ${className ?? ''}`}
      style={rootStyle}
      data-mode={mode}
      data-phase={phase}
    >
      <div className="stc-head">
        <span className="stc-title">Split the check</span>
        <span className="stc-led" aria-hidden="true" />
        <span className="stc-slits" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
        <div className="stc-slot" aria-hidden="true" />
      </div>

      <div className="stc-paper-wrap">
        <div ref={paperRef} className="stc-paper" style={{ height: paperHeight }}>
          <div className="stc-paper-shade" aria-hidden="true" />

          <div className="stc-total">
            <div className="stc-total-line">
              <span className="stc-currency">{currency}</span>
              {editing ? (
                <input
                  ref={inputRef}
                  className="stc-amount-input"
                  value={draft}
                  inputMode="decimal"
                  autoComplete="off"
                  spellCheck={false}
                  aria-label="Total amount"
                  onChange={(e) => {
                    notifyUser()
                    onDraftChange(e.target.value)
                  }}
                  onBlur={finishEditing}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === 'Escape') {
                      e.preventDefault()
                      e.currentTarget.blur()
                    }
                  }}
                />
              ) : (
                <button
                  type="button"
                  className="stc-amount-btn"
                  onClick={() => {
                    notifyUser()
                    startEditing()
                  }}
                  aria-label={`Edit total ${currency}${amountLabel(totalCents)}`}
                >
                  {amountLabel(totalCents)}
                </button>
              )}
            </div>
            <button
              type="button"
              className="stc-pencil"
              onClick={() => {
                notifyUser()
                if (editing) finishEditing()
                else startEditing()
              }}
              aria-label="Edit total"
            >
              <svg viewBox="0 0 28 28" aria-hidden="true">
                <path
                  d="M5.6 22.6 L6.6 17.4 L18.4 5.6 C19.5 4.5 21.2 4.5 22.3 5.6 L22.4 5.7 C23.5 6.8 23.5 8.5 22.4 9.6 L10.6 21.4 Z M16.6 7.4 L20.6 11.4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          <div className="stc-divider" style={{ top: 82 + SLOT_INSET }} />

          {showSelect && (
            <div className="stc-select" data-layer="select" aria-hidden={mode !== 'select'}>
              <div className="stc-avatars">
                {people.map((person, i) => {
                  const isSel = selected.includes(person.id)
                  const flying = flyingIds.has(person.id)
                  return (
                    <button
                      type="button"
                      key={person.id}
                      className="stc-person"
                      data-selected={isSel}
                      data-flying={flying || undefined}
                      onClick={() => {
                        notifyUser()
                        toggle(person.id)
                      }}
                      tabIndex={mode === 'select' ? 0 : -1}
                      aria-pressed={isSel}
                      aria-label={`${person.name}${isSel ? ', included' : ', excluded'}`}
                    >
                      <span className="stc-person-face">
                        <AvatarTile person={person} index={i} className="stc-tile-select" />
                        <Badge selected={isSel} />
                      </span>
                      <span className="stc-name">{person.name}</span>
                    </button>
                  )
                })}
              </div>

              <div className="stc-divider stc-divider-2" style={{ top: 203.5 + SLOT_INSET }} />

              <div className="stc-youpay">
                <span className="stc-youpay-label">You pay</span>
                <span className="stc-money">
                  <span className="stc-dollar">{currency}</span>
                  <RollingText text={amountLabel(youPayCents)} />
                </span>
              </div>
            </div>
          )}

          {showReceipt && (
            <div className="stc-receipt" data-layer="receipt" aria-hidden={mode !== 'receipt'}>
              <div className="stc-rows" style={{ top: ROW_1_TOP + SLOT_INSET }}>
                {shares.map(({ person, cents }) => (
                  <div className="stc-row" key={person.id} style={{ height: ROW_PITCH }}>
                    <span className="stc-row-avatar" data-flying={flyingIds.has(person.id) || undefined}>
                      <AvatarTile
                        person={person}
                        index={people.findIndex((p) => p.id === person.id)}
                        className="stc-tile-row"
                        slotId={person.id}
                      />
                    </span>
                    <span className="stc-row-name">{person.name}</span>
                    <span className="stc-row-leader" aria-hidden="true" />
                    <span className="stc-row-amount">
                      {currency}
                      {amountLabel(cents)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="stc-divider stc-divider-receipt" style={{ top: divider2Top }} />
            </div>
          )}

          <button
            type="button"
            className={`stc-button ${mode === 'receipt' || phase === 'toReceipt' ? 'is-light' : 'is-dark'} ${
              pressing ? 'is-pressing' : ''
            }`}
            style={{
              top: buttonTop,
              height: buttonHeight,
              opacity: mode === 'select' && !canSplit ? 1 : undefined,
            }}
            disabled={mode === 'select' && !canSplit}
            data-disabled={mode === 'select' && !canSplit}
            onPointerDown={() => setPressing(true)}
            onPointerUp={() => setPressing(false)}
            onPointerLeave={() => setPressing(false)}
            onPointerCancel={() => setPressing(false)}
            onClick={() => {
              notifyUser()
              if (mode === 'select') goReceipt()
              else goSelect()
            }}
          >
            <span className="stc-button-bg stc-button-bg-dark" aria-hidden="true" />
            <span className="stc-button-bg stc-button-bg-light" aria-hidden="true" />
            <span className="stc-button-label">
              <span className="stc-button-label-dark">Split bill</span>
              <span className="stc-button-label-light">Edit split</span>
            </span>
          </button>

          {flies.map((f) => {
            const person = people.find((p) => p.id === f.id)!
            const index = people.findIndex((p) => p.id === f.id)
            const scale = f.to.w / f.from.w
            const dx = f.to.x - f.from.x
            const dy = f.to.y - f.from.y
            const isSel = selected.includes(f.id)
            return (
              <span
                key={`${f.id}-${phase}`}
                className="stc-fly"
                data-fly-id={f.id}
                data-selected={isSel}
                style={{
                  left: f.from.x,
                  top: f.from.y,
                  width: f.from.w,
                  height: f.from.h,
                  transform: f.moved ? `translate(${dx}px, ${dy}px) scale(${scale})` : 'none',
                  ['--stc-fly-k' as string]: f.from.w / 56,
                }}
                onClick={
                  phase === 'toSelect'
                    ? () => {
                        notifyUser()
                        toggle(f.id)
                      }
                    : undefined
                }
              >
                <span className="stc-fly-face">
                  <AvatarTile person={person} index={index} />
                  <Badge selected={isSel} className="stc-fly-badge" />
                </span>
              </span>
            )
          })}
        </div>
      </div>
    </div>
  )
})

export default SplitTheCheck
