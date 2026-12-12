import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'framer-motion'
import { Trend, Video, asset, fmtDate, fmtMult, PLATFORM_NAME } from './data'

export function Tile({ src, platform, className, style, small }: { src: string | null; platform: string; className?: string; style?: React.CSSProperties; small?: boolean }) {
  const [bad, setBad] = useState(false)
  const [ok, setOk] = useState(false)
  if (!src || bad)
    return (
      <div className={`flex items-center justify-center overflow-hidden ${className ?? ''}`} style={{ background: 'linear-gradient(160deg,#26262D 0%,#3a1c10 100%)', ...style }}>
        {!small && <span className="micro text-t2" style={{ fontSize: 8 }}>{PLATFORM_NAME[platform] ?? platform}</span>}
      </div>
    )
  return (
    <span className={`relative block overflow-hidden ${ok ? '' : 'shimmer'} ${className ?? ''}`} style={style}>
      <img ref={(el) => { if (el?.complete && el.naturalWidth) setOk(true) }} src={asset(src)} alt="" draggable={false} onLoad={() => setOk(true)} onError={() => setBad(true)} className="block h-full w-full object-cover" style={{ opacity: ok ? 1 : 0, transition: 'opacity 200ms' }} />
    </span>
  )
}

const counted = new Set<string>()
export function CountUp({ id, value, className }: { id: string; value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  const reduce = useReducedMotion()
  const [v, setV] = useState(value)
  useEffect(() => {
    if (!inView || counted.has(id)) return
    counted.add(id)
    if (reduce) return
    const c = animate(value * 0.6, value, { duration: 0.8, ease: [0.16, 1, 0.3, 1], onUpdate: setV })
    return () => { c.stop(); setV(value) }
  }, [inView, id, value, reduce])
  return <span ref={ref} className={className}>{fmtMult(v)}</span>
}

export function ThumbRow({ videos, max }: { videos: Video[]; max: number }) {
  const seen = new Set<string>()
  const firsts = videos.filter((v) => !seen.has(v.handle) && !!seen.add(v.handle))
  const picked = [...firsts, ...videos.filter((v) => !firsts.includes(v))].slice(0, max)
  return (
    <div className="flex flex-wrap overflow-hidden" style={{ height: 88, gap: 6 }}>
      {picked.map((v) => (
        <Tile key={v.id} src={v.thumb} platform={v.platform} className="flex-none" style={{ width: 64, height: 88, borderRadius: 10 }} />
      ))}
    </div>
  )
}

function linePath(pts: [number, number][]) {
  return pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')
}
function scale(spread: Trend['spread'], w: number, h: number, pad: { t: number; r: number; b: number; l: number }) {
  const max = Math.max(...spread.map((s) => s.views), 1)
  const n = Math.max(spread.length - 1, 1)
  const x = (i: number) => pad.l + (i / n) * (w - pad.l - pad.r)
  const y = (v: number) => pad.t + (1 - v / max) * (h - pad.t - pad.b)
  return { x, y, pts: spread.map((s, i) => [x(i), y(s.views)] as [number, number]) }
}

export function Sparkline({ spread, color, w = 84, h = 32 }: { spread: Trend['spread']; color: string; w?: number; h?: number }) {
  if (spread.length < 2) return null
  const { pts } = scale(spread, w, h, { t: 3, r: 3, b: 3, l: 1 })
  const last = pts[pts.length - 1]
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden>
      <path d={linePath(pts)} fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r={2.25} fill={color} />
    </svg>
  )
}

export function SpreadChart({ trend }: { trend: Trend }) {
  const box = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(342)
  const gid = useId().replace(/:/g, '')
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    setW(el.clientWidth)
    return () => ro.disconnect()
  }, [])
  const h = 180
  const pad = { t: 16, r: 12, b: 26, l: 8 }
  const { spread } = trend
  if (spread.length < 2) return null
  const { x, y, pts } = scale(spread, w, h, pad)
  const base = h - pad.b
  const last = pts[pts.length - 1]
  const perDay: Record<number, number> = {}
  const dots = trend.videos
    .filter((v): v is Video & { publishedAt: string } => !!v.publishedAt)
    .map((v) => {
      const i = spread.findIndex((s) => s.date === v.publishedAt.slice(0, 10))
      if (i < 0) return null
      const k = (perDay[i] = (perDay[i] ?? 0) + 1) - 1
      return { id: v.id, cx: x(i), cy: Math.max(6, y(spread[i].views) - k * 8) }
    })
    .filter((d): d is { id: string; cx: number; cy: number } => !!d)
  return (
    <div ref={box} className="w-full">
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Cumulative views from ${fmtDate(spread[0].date)} to ${fmtDate(spread[spread.length - 1].date)}`}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FF5A1F" stopOpacity="0.22" />
            <stop offset="1" stopColor="#FF5A1F" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1={pad.l} x2={w - pad.r} y1={base} y2={base} stroke="#27272E" strokeWidth={1} />
        <path d={`${linePath(pts)} L${last[0]} ${base} L${pts[0][0]} ${base} Z`} fill={`url(#${gid})`} />
        <path d={linePath(pts)} fill="none" stroke="#FF5A1F" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        {dots.map((d) => (
          <circle key={d.id} cx={d.cx} cy={d.cy} r={3} fill="#09090B" stroke="#FAFAFA" strokeWidth={1.5} />
        ))}
        <circle className="pulse" cx={last[0]} cy={last[1]} r={4} fill="#FF5A1F" />
        <circle cx={last[0]} cy={last[1]} r={4} fill="#FF5A1F" />
        <text x={pad.l} y={h - 8} fill="#6B6B76" fontSize={10} className="num">{fmtDate(spread[0].date)}</text>
        <text x={w - pad.r} y={h - 8} fill="#6B6B76" fontSize={10} textAnchor="end" className="num">{fmtDate(spread[spread.length - 1].date)}</text>
      </svg>
    </div>
  )
}

export function ThumbFan({ videos, w = 32, h = 44, outline = '#131316' }: { videos: Video[]; w?: number; h?: number; outline?: string }) {
  const three = videos.slice(0, 3)
  const tilt = [-4, 0, 4]
  return (
    <div className="flex items-end">
      {three.map((v, i) => (
        <Tile key={v.id} src={v.thumb} platform={v.platform} small style={{ width: w, height: h, borderRadius: 8, marginLeft: i ? -8 : 0, transform: `rotate(${tilt[i]}deg)`, boxShadow: `0 0 0 2px ${outline}`, zIndex: i, position: 'relative', flex: 'none' }} />
      ))}
    </div>
  )
}

export const Icon = {
  flame: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="#FF5A1F" aria-hidden><path d="M12 2c.6 3.2 2.4 4.9 4 6.8 1.5 1.8 2.5 3.7 2.5 6.2A6.5 6.5 0 0 1 12 21.5 6.5 6.5 0 0 1 5.5 15c0-1.9.7-3.5 1.8-4.8.3 1.4 1 2.4 2 2.9C9 9.5 9.8 5.2 12 2Z" /></svg>
  ),
  back: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M15 5l-7 7 7 7" /></svg>
  ),
  out: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M7 17L17 7M9 7h8v8" /></svg>
  ),
  close: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
  ),
  save: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 20h14" /></svg>
  ),
  copy: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="9" y="9" width="11" height="11" rx="2.5" /><path d="M5 15V6a2 2 0 0 1 2-2h9" /></svg>
  ),
}
