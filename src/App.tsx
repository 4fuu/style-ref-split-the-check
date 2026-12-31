import { useEffect, useRef, useState } from 'react'
import { SplitTheCheck, SplitTheCheckHandle } from './components/split-the-check'
import './App.css'

export default function App() {
  const params = new URLSearchParams(window.location.search)
  const isReplica = params.get('stage') === '1'
  const ref = useRef<SplitTheCheckHandle>(null)
  const [auto, setAuto] = useState(params.get('auto') !== '0' && !params.has('noauto'))
  const [splitCount, setSplitCount] = useState(0)
  const [scale, setScale] = useState(() => window.innerWidth / 702)

  useEffect(() => {
    if (!isReplica) return
    const update = () => setScale(window.innerWidth / 702)
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [isReplica])

  useEffect(() => {
    if (!isReplica) return
    const w = window as unknown as { __stc?: SplitTheCheckHandle }
    w.__stc = ref.current ?? undefined
  })

  if (isReplica) {
    return (
      <div className="replica">
        <div className="replica-stage" style={{ transform: `translateY(-2.25px) scale(${scale})` }}>
          <SplitTheCheck
            ref={ref}
            autoplay={auto}
            onSplit={() => setSplitCount((n) => n + 1)}
            onUserInteract={() => setAuto(false)}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page-head">
        <h1>Split the check</h1>
        <p>
          把账单变成一张小票：点头像选分摊的人，金额像里程表一样滚动，按下 Split bill 打印分账小票。
          <br />
          Tap people to split, watch the share roll, then print the receipt.
        </p>
      </div>

      <div className="stage-wrap">
        <SplitTheCheck
          ref={ref}
          autoplay={auto}
          onSplit={() => setSplitCount((n) => n + 1)}
          onUserInteract={() => setAuto(false)}
        />
      </div>

      <div className="controls">
        <button type="button" className="pill-btn" aria-pressed={auto} onClick={() => setAuto((v) => !v)}>
          <span className="dot" style={{ background: auto ? '#2bd968' : '#b9b8c0' }} />
          {auto ? 'Auto play on' : 'Auto play off'}
        </button>
        <span>or tap the people and press Split bill yourself{splitCount > 0 ? ` · split ${splitCount}×` : ''}</span>
      </div>
    </div>
  )
}
