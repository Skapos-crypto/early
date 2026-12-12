import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { toPng } from 'html-to-image'
import { CATS, PLATFORM_NAME, PLATFORM_TAG, SEP, Trend, Video, data, fmtDate, fmtMult, fmtNum, today, totalVideos } from './data'
import { CountUp, Icon, Sparkline, SpreadChart, ThumbFan, ThumbRow, Tile } from './ui'

type Region = 'global' | 'UAE'
const byMultiple = (a: { multiple: number | null }, b: { multiple: number | null }) => (b.multiple ?? 0) - (a.multiple ?? 0)

function Wordmark({ size = 20 }: { size?: number }) {
  return (
    <span className="inline-flex items-center font-bold" style={{ fontSize: size, lineHeight: 1, letterSpacing: '0.08em' }}>
      EARLY
      <span className="rounded-full bg-fire" style={{ width: size * 0.3, height: size * 0.3, marginLeft: size * 0.15, alignSelf: 'flex-end', marginBottom: size * 0.08 }} />
    </span>
  )
}

function RegionToggle({ region, onChange }: { region: Region; onChange: (r: Region) => void }) {
  const opts: { key: Region; label: string }[] = [{ key: 'global', label: 'Global' }, { key: 'UAE', label: 'UAE' }]
  return (
    <div role="tablist" aria-label="Region" className="relative grid grid-cols-2 rounded-full bg-elevated p-[3px]" style={{ width: 148 }}>
      <span className="absolute rounded-full bg-t1" style={{ top: 3, bottom: 3, left: 3, width: 71, transform: `translateX(${region === 'global' ? 0 : 71}px)`, transition: 'transform 220ms cubic-bezier(0.3,0.7,0.2,1)' }} />
      {opts.map((o) => (
        <button key={o.key} role="tab" aria-selected={region === o.key} onClick={() => onChange(o.key)} className="relative z-10 h-[30px] text-[13px] font-semibold" style={{ color: region === o.key ? '#09090B' : '#A1A1AA', transition: 'color 220ms' }}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

function TrendCard({ trend, full, thumbs, onOpen }: { trend: Trend; full?: boolean; thumbs?: number; onOpen: () => void }) {
  const fire = trend.lane === 'catching-fire'
  const top = [...trend.videos].sort(byMultiple)[0]
  const topLine = top && [`@${top.handle}`, PLATFORM_NAME[top.platform], top.views != null ? fmtNum(top.views) : null, top.publishedAt ? fmtDate(top.publishedAt) : null].filter(Boolean).join(SEP)
  return (
    <button onClick={onOpen} className={`press flex flex-col rounded-2xl bg-surface text-left active:bg-elevated ${full ? 'w-full' : 'flex-none snap-start'}`} style={{ width: full ? undefined : 268, minHeight: 268, padding: 14, border: `1px solid ${fire ? '#FF5A1F40' : '#27272E'}` }}>
      <div className="flex w-full items-start justify-between">
        <div>
          <CountUp key={trend.id} id={trend.id} value={trend.multiple} className={`num block text-[28px] font-bold leading-8 ${fire ? 'fire-text' : 'text-t1'}`} />
          <span className="micro mt-0.5 block text-t3">Breakout</span>
        </div>
        <Sparkline spread={trend.spread} color={fire ? '#FF5A1F' : '#34D399'} />
      </div>
      <div className="clamp2 mt-2.5 text-[15px] font-semibold leading-5 text-t1">{trend.name}</div>
      {topLine && <div className="mt-1 w-full truncate text-[12px] leading-4 text-t2">{topLine}</div>}
      <div className="mt-auto w-full pt-3">
        <ThumbRow videos={trend.videos} max={thumbs ?? (full ? 5 : 3)} />
        <div className="mt-2.5 text-[12px] leading-4 text-t2">
          <span className="num text-[13px] font-bold text-t1">{fmtNum(trend.totalViews)}</span> views{SEP}<span className="num text-[13px] font-bold text-t1">{trend.creators}</span> creators
        </div>
      </div>
    </button>
  )
}

function Ticker({ trends, onOpen }: { trends: Trend[]; onOpen: (t: Trend) => void }) {
  if (!trends.length) return null
  const items = (dup: boolean) =>
    trends.map((t) => (
      <button key={t.id + (dup ? '-b' : '')} onClick={() => onOpen(t)} tabIndex={dup ? -1 : 0} className="flex flex-none items-center gap-1.5 whitespace-nowrap px-3.5 text-[12px] font-medium text-t2">
        {t.name}
        <span className="num font-bold" style={{ color: t.lane === 'catching-fire' ? '#FF5A1F' : '#34D399' }}>▲{fmtMult(t.multiple)}</span>
      </button>
    ))
  return (
    <div className="ticker noscroll border-y border-hairline bg-surface" aria-label="Trend ticker">
      <div className="ticker-track flex h-9 w-max items-center" style={{ animationDuration: `${trends.length * 7}s` }}>
        {items(false)}
        <div className="ticker-dup flex items-center" aria-hidden>{items(true)}</div>
      </div>
    </div>
  )
}

function Feed({ region, setRegion, cat, setCat, onOpen, inert }: { inert: boolean; region: Region; setRegion: (r: Region) => void; cat: string; setCat: (c: string) => void; onOpen: (t: Trend) => void }) {
  const inRegion = useMemo(() => data.trends.filter((t) => t.region === region), [region])
  const cats = CATS.filter((c) => inRegion.some((t) => t.category === c.key))
  const ranked = useMemo(() => [...inRegion].sort(byMultiple), [inRegion])
  const shown = ranked.filter((t) => cat === 'all' || t.category === cat)
  const fire = shown.filter((t) => t.lane === 'catching-fire')
  const every = shown.filter((t) => t.lane === 'everywhere')
  return (
    <div inert={inert} className="noscroll absolute inset-0 overflow-y-auto">
      <header className="sticky top-0 z-20 flex items-center justify-between bg-canvas/90 px-5 pb-3 pt-5 backdrop-blur">
        <Wordmark />
        <RegionToggle region={region} onChange={setRegion} />
      </header>
      <Ticker key={region} trends={ranked} onOpen={onOpen} />
      <div className="noscroll flex gap-2 overflow-x-auto px-5 pb-1 pt-4">
        {[{ key: 'all', label: 'All' }, ...cats].map((c) => {
          const on = cat === c.key
          return (
            <button key={c.key} aria-pressed={on} onClick={() => setCat(c.key)} className={`press h-8 flex-none rounded-full px-3.5 text-[13px] font-medium ${on ? 'bg-t1 text-canvas' : 'border border-hairline bg-surface text-t2'}`}>
              {c.label}
            </button>
          )
        })}
      </div>
      {fire.length > 0 && (
        <section className="mt-6">
          <div className="px-5">
            <h2 className="flex items-center gap-1.5 text-[18px] font-semibold leading-6">{Icon.flame} Catching fire</h2>
            <p className="mt-0.5 text-[13px] text-t2">Small creators, big jumps</p>
          </div>
          {fire.length === 1 ? (
            <div className="mt-3 px-5"><TrendCard key={fire[0].id} trend={fire[0]} full thumbs={3} onOpen={() => onOpen(fire[0])} /></div>
          ) : (
            <div className="noscroll mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1" style={{ scrollPaddingLeft: 20 }}>
              {fire.map((t) => <TrendCard key={t.id} trend={t} onOpen={() => onOpen(t)} />)}
              <span className="w-2 flex-none" />
            </div>
          )}
        </section>
      )}
      {every.length > 0 && (
        <section className="mt-7 px-5">
          <h2 className="text-[18px] font-semibold leading-6">Everywhere</h2>
          <p className="mt-0.5 text-[13px] text-t2">Already in millions of feeds</p>
          <div className="mt-3 flex flex-col gap-3">
            {every.map((t) => <TrendCard key={t.id} trend={t} full onOpen={() => onOpen(t)} />)}
          </div>
        </section>
      )}
      <footer className="px-5 pb-10 pt-8 text-[12px] leading-[18px] text-t3">
        <p>Ranked from <span className="num">{totalVideos.toLocaleString('en-US')}</span> videos posted {fmtDate(data.window.from)} to {fmtDate(data.window.to)}{SEP}<span className="num">{data.stats.boostsDropped.toLocaleString('en-US')}</span> paid boosts filtered out.</p>
        <p className="mt-1">Data from Oriane{SEP}references from Mobbin{SEP}built with Devin</p>
      </footer>
    </div>
  )
}

function LanePill({ lane }: { lane: Trend['lane'] }) {
  return lane === 'catching-fire' ? (
    <span className="micro fire-bg inline-block rounded-full px-2 py-1 text-canvas">Catching fire</span>
  ) : (
    <span className="micro inline-block rounded-full px-2 py-1 text-mint" style={{ background: '#34D3991F' }}>Everywhere</span>
  )
}

function VideoRow({ v }: { v: Video }) {
  const meta = [v.views != null ? `${fmtNum(v.views)} views` : null, v.followers != null ? `${fmtNum(v.followers)} followers` : null].filter(Boolean).join(SEP)
  return (
    <li className="flex items-center gap-3 border-b border-hairline py-3 last:border-0">
      <div className="relative flex-none">
        <Tile src={v.thumb} platform={v.platform} className="rounded-lg" style={{ width: 52, height: 72 }} />
        <span className="micro absolute bottom-1 left-1 rounded bg-canvas/85 px-1 py-px text-t1" style={{ fontSize: 9 }}>{PLATFORM_TAG[v.platform]}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <Tile src={v.avatar} platform={v.platform} small className="flex-none rounded-full" style={{ width: 18, height: 18 }} />
          <span className="truncate text-[13px] font-semibold text-t1">@{v.handle}</span>
        </div>
        {meta && <div className="num mt-1 truncate text-[12px] text-t2">{meta}</div>}
        <div className="mt-1.5 flex items-center gap-2">
          {v.multiple != null && <span className="num fire-bg rounded-full px-2 py-0.5 text-[11px] font-bold text-canvas">{fmtMult(v.multiple)}</span>}
          {v.publishedAt && <span className="num text-[12px] text-t3">{fmtDate(v.publishedAt)}</span>}
        </div>
      </div>
      <a href={v.url} target="_blank" rel="noopener noreferrer" aria-label={`Open @${v.handle} post`} className="press flex h-10 w-10 flex-none items-center justify-center rounded-full bg-elevated text-t1 active:bg-pressed">
        {Icon.out}
      </a>
    </li>
  )
}

function TrendPage({ trend, onBack, onCall, inert }: { trend: Trend; onBack: () => void; onCall: () => void; inert: boolean }) {
  const videos = [...trend.videos].sort(byMultiple)
  return (
    <motion.div inert={inert} className="absolute inset-0 z-30 flex flex-col bg-canvas" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.3, ease: [0.3, 0.7, 0.2, 1] }}>
      <div className="noscroll flex-1 overflow-y-auto px-5 pb-6">
        <div className="sticky top-0 z-10 -mx-5 bg-canvas/90 px-5 pb-2 pt-5 backdrop-blur">
          <button onClick={onBack} aria-label="Back" className="press flex h-10 w-10 items-center justify-center rounded-full bg-elevated text-t1 active:bg-pressed">{Icon.back}</button>
        </div>
        <div className="mt-3"><LanePill lane={trend.lane} /></div>
        <h1 className="mt-3 text-[24px] font-bold leading-[30px]">{trend.name}</h1>
        <div className="mt-3 flex items-baseline gap-2.5">
          <span className="num fire-text text-[44px] font-bold leading-[48px]">{fmtMult(trend.multiple)}</span>
          <span className="text-[13px] text-t2">median breakout</span>
        </div>
        <p className="mt-3 text-[13px] leading-5 text-t2">{trend.whySpreading}</p>
        <div className="mt-5 grid grid-cols-3 rounded-2xl border border-hairline bg-surface py-3.5">
          {[
            { v: fmtNum(trend.totalViews), l: 'total views' },
            { v: String(trend.creators), l: 'creators' },
            { v: fmtDate(trend.firstSeen), l: 'first seen' },
          ].map((s, i) => (
            <div key={s.l} className={`px-4 ${i ? 'border-l border-hairline' : ''}`}>
              <div className="num text-[14px] font-bold leading-5 text-t1">{s.v}</div>
              <div className="mt-0.5 text-[12px] text-t3">{s.l}</div>
            </div>
          ))}
        </div>
        <h2 className="mt-7 text-[18px] font-semibold leading-6">How it spread</h2>
        <p className="mt-0.5 text-[12px] text-t3">Cumulative views by post date{SEP}each dot is a video</p>
        <div className="mt-2"><SpreadChart trend={trend} /></div>
        <h2 className="mt-6 text-[18px] font-semibold leading-6">Videos <span className="num text-t3">({videos.length})</span></h2>
        <ul className="mt-1">{videos.map((v) => <VideoRow key={v.id} v={v} />)}</ul>
      </div>
      <div className="flex-none border-t border-hairline bg-canvas px-5 pb-5 pt-3">
        <button onClick={onCall} className="press fire-bg h-[52px] w-full rounded-full text-[15px] font-bold text-canvas">{`Call it${SEP}${today()}`}</button>
      </div>
    </motion.div>
  )
}

function ShareCard({ trend, cardRef }: { trend: Trend; cardRef: React.RefObject<HTMLDivElement | null> }) {
  return (
    <div ref={cardRef} className="relative flex flex-col overflow-hidden bg-canvas" style={{ width: 230, aspectRatio: '9 / 16', padding: 16, borderRadius: 20 }}>
      <div className="absolute inset-x-0 top-0" style={{ height: 240, background: 'radial-gradient(120% 90% at 50% 0%, #FF5A1F55 0%, #FF6B0022 42%, transparent 72%)' }} />
      <div className="relative flex items-center justify-between">
        <Wordmark size={12} />
        <span className="micro rounded-full bg-elevated px-2 py-1 text-t1" style={{ fontSize: 8 }}>{today()}</span>
      </div>
      <div className="relative mt-7 text-[11px] text-t2">I called it on <span className="num">{today()}</span></div>
      <div className="clamp2 relative mt-1 text-[18px] font-bold leading-[22px]">{trend.name}</div>
      <div className="relative mt-3">
        <span className="num fire-text text-[52px] font-bold leading-[56px]">{fmtMult(trend.multiple)}</span>
        <div className="micro text-t3" style={{ fontSize: 8 }}>median breakout</div>
      </div>
      <div className="relative mt-3"><Sparkline spread={trend.spread} color="#FF5A1F" w={198} h={44} /></div>
      <div className="relative mt-auto">
        <ThumbFan videos={trend.videos} w={40} h={56} outline="#09090B" />
        <div className="num mt-3 text-[10px] text-t2">{trend.creators} creators{SEP}{fmtNum(trend.totalViews)} views</div>
      </div>
    </div>
  )
}

async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); return true } catch { /* fall through */ }
  const ta = document.createElement('textarea')
  ta.value = text
  ta.style.cssText = 'position:fixed;opacity:0'
  document.body.appendChild(ta)
  ta.select()
  const ok = document.execCommand('copy')
  ta.remove()
  return ok
}

function CallSheet({ trend, onClose }: { trend: Trend; onClose: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [copied, setCopied] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const sheetRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onClose(); return }
      if (e.key !== 'Tab' || !sheetRef.current) return
      const f = [...sheetRef.current.querySelectorAll<HTMLElement>('button:not([disabled])')]
      if (!f.length) return
      const first = f[0], last = f[f.length - 1], a = document.activeElement
      if (!sheetRef.current.contains(a)) { e.preventDefault(); first.focus() }
      else if (e.shiftKey && a === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); prev?.focus?.() }
  }, [onClose])
  const text = `I called it on ${today()}: ${trend.name}, ${fmtNum(trend.totalViews)} views, ${fmtMult(trend.multiple)} breakout. Found with EARLY`
  const save = async () => {
    if (!cardRef.current || saving) return
    setSaving(true); setFailed(null)
    try {
      const opts = { canvasWidth: 1080, canvasHeight: 1920, pixelRatio: 1, cacheBust: false, style: { borderRadius: '0' } }
      await toPng(cardRef.current, opts)
      const url = await toPng(cardRef.current, opts)
      const a = document.createElement('a')
      a.href = url
      a.download = `early-${trend.id}.png`
      a.click()
    } catch { setFailed('Could not save the image') }
    setSaving(false)
  }
  const copy = async () => {
    if (await copyText(text)) {
      setCopied(true); setFailed(null)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 2000)
    } else setFailed('Could not copy')
  }
  return (
    <>
      <motion.div className="absolute inset-0 z-40 bg-black" initial={{ opacity: 0 }} animate={{ opacity: 0.65 }} exit={{ opacity: 0 }} transition={{ duration: 0.28 }} onClick={onClose} />
      <motion.div role="dialog" aria-label="You called it" aria-modal="true" ref={sheetRef} className="noscroll absolute inset-x-0 bottom-0 z-50 max-h-full overflow-y-auto rounded-t-[28px] border-t border-hairline bg-surface px-5 pb-6 pt-2.5" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}>
        <div className="mx-auto h-1 w-9 rounded-full bg-pressed" />
        <div className="mt-3 flex items-center justify-between">
          <h2 className="text-[18px] font-semibold">You called it</h2>
          <button ref={closeRef} onClick={onClose} aria-label="Close" className="press flex h-9 w-9 items-center justify-center rounded-full bg-elevated text-t2 active:bg-pressed">{Icon.close}</button>
        </div>
        <div className="mt-4 flex justify-center">
          <div className="rounded-[21px] border border-hairline"><ShareCard trend={trend} cardRef={cardRef} /></div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button onClick={save} disabled={saving} className="press fire-bg flex h-12 items-center justify-center gap-2 rounded-full text-[14px] font-bold text-canvas disabled:opacity-70">{Icon.save}{saving ? 'Saving' : 'Save image'}</button>
          <button onClick={copy} className="press flex h-12 items-center justify-center gap-2 rounded-full bg-elevated text-[14px] font-semibold text-t1 active:bg-pressed">{Icon.copy}{copied ? 'Copied' : 'Copy'}</button>
        </div>
        {failed && <p role="alert" className="mt-3 text-center text-[12px] text-t2">{failed}</p>}
      </motion.div>
    </>
  )
}

export default function App() {
  const [region, setRegionRaw] = useState<Region>('global')
  const [cat, setCat] = useState('all')
  const [open, setOpen] = useState<Trend | null>(null)
  const [sheet, setSheet] = useState(false)
  const setRegion = (r: Region) => { setRegionRaw(r); setCat('all') }
  const closeSheet = useCallback(() => setSheet(false), [])
  const back = () => { setSheet(false); setOpen(null) }
  return (
    <MotionConfig reducedMotion="user">
      <div className="shell">
        <aside className="brand">
          <Wordmark size={40} />
          <p className="mt-4 text-[18px] leading-7 text-t2">See what's catching fire, before your feed does.</p>
          <ul className="num mt-8 space-y-2 text-[14px] text-t2">
            {data.stats.unique != null && <li><span className="font-bold text-t1">{data.stats.unique.toLocaleString('en-US')}</span> videos checked</li>}
            <li><span className="font-bold text-t1">{data.stats.boostsDropped.toLocaleString('en-US')}</span> paid boosts dropped</li>
            <li><span className="font-bold text-t1">{data.trends.length}</span> trends found</li>
          </ul>
          <p className="mt-8 text-[12px] leading-[18px] text-t3">Data: Oriane{SEP}Design references: Mobbin{SEP}Built with Devin</p>
        </aside>
        <main className="phone">
          <Feed region={region} setRegion={setRegion} cat={cat} setCat={setCat} onOpen={setOpen} inert={!!open} />
          <AnimatePresence>{open && <TrendPage key={open.id} trend={open} onBack={back} onCall={() => setSheet(true)} inert={sheet} />}</AnimatePresence>
          <AnimatePresence>{open && sheet && <CallSheet key="sheet" trend={open} onClose={closeSheet} />}</AnimatePresence>
        </main>
      </div>
    </MotionConfig>
  )
}
