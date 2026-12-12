import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import boostsRaw from '../data/boosts.json'
import uaeIds from '../data/uae_ids.json'
import { PLATFORM_NAME, SEP, Trend, data, fmtMult, fmtNum, today } from './data'
import { Icon, Tile } from './ui'

export const store = {
  get<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d } catch { return d } },
  set(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* storage unavailable */ } },
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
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
  return (
    <>
      <motion.div className="absolute inset-0 z-40 bg-black" initial={{ opacity: 0 }} animate={{ opacity: 0.65 }} exit={{ opacity: 0 }} transition={{ duration: 0.28 }} onClick={onClose} />
      <motion.div role="dialog" aria-label={title} aria-modal="true" ref={sheetRef} className="noscroll absolute inset-x-0 bottom-0 z-50 max-h-full overflow-y-auto rounded-t-[28px] border-t border-hairline bg-surface px-5 pb-6 pt-2.5" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}>
        <div className="mx-auto h-1 w-9 rounded-full bg-pressed" />
        <div className="mt-3 flex items-center justify-between gap-3">
          <h2 className="text-[18px] font-semibold leading-6">{title}</h2>
          <button ref={closeRef} onClick={onClose} aria-label="Close" className="press flex h-9 w-9 flex-none items-center justify-center rounded-full bg-elevated text-t2 active:bg-pressed">{Icon.close}</button>
        </div>
        {children}
      </motion.div>
    </>
  )
}

export function Help({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={(e) => { e.stopPropagation(); onClick() }} aria-label="What does this number mean?" className="pointer-events-auto relative inline-flex h-6 w-6 flex-none items-center justify-center align-middle">
      <span className="num flex h-4 w-4 items-center justify-center rounded-full border border-t3 text-[10px] font-bold leading-none text-t2">?</span>
    </button>
  )
}

export function ExplainSheet({ onClose }: { onClose: () => void }) {
  const rows = [
    { h: 'What "15x" means', p: 'Views divided by followers. A small account getting 15 times its audience means people are sharing it.' },
    { h: 'How a trend is found', p: '3 or more different creators, the same thing, in the same two weeks.' },
    { h: 'Why paid boosts are dropped', p: 'If under 1% of viewers liked, commented or shared, the views were probably bought, so the video is left out.' },
  ]
  return (
    <Sheet title="How to read the number" onClose={onClose}>
      <div className="mt-4 flex items-baseline gap-2.5">
        <span className="num fire-text text-[44px] font-bold leading-[48px]">15x</span>
        <span className="num text-[12px] text-t2">= views ÷ followers</span>
      </div>
      <ul className="mt-4 space-y-3">
        {rows.map((r) => (
          <li key={r.h} className="rounded-2xl border border-hairline bg-elevated p-3.5">
            <div className="text-[14px] font-semibold text-t1">{r.h}</div>
            <p className="mt-1 text-[13px] leading-5 text-t2">{r.p}</p>
          </li>
        ))}
      </ul>
    </Sheet>
  )
}

const boosts = boostsRaw as { platform: string; views: number; interactions: number; engagement: number }[]
export function BoostSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="Looked viral, almost nobody engaged" onClose={onClose}>
      <p className="mt-2 text-[13px] leading-5 text-t2">The {boosts.length} biggest of the <span className="num">{data.stats.boostsDropped}</span> videos we dropped. Under 1% of viewers liked, commented or shared.</p>
      <div className="mt-4 grid grid-cols-[1fr_auto_auto_auto] gap-x-4 text-[12px]">
        {['Platform', 'Views', 'Likes + comments + shares', 'Engaged'].map((h, i) => <div key={h} className={`micro border-b border-hairline pb-2 text-t3 ${i ? 'text-right' : ''} ${i === 2 ? 'max-w-[92px]' : ''}`} style={{ fontSize: 9 }}>{h}</div>)}
        {boosts.map((b, i) => [
          <div key={i + 'p'} className="border-b border-hairline py-2.5 text-[13px] text-t1">{PLATFORM_NAME[b.platform] ?? b.platform}</div>,
          <div key={i + 'v'} className="num border-b border-hairline py-2.5 text-right text-[13px] font-bold text-t1">{fmtNum(b.views)}</div>,
          <div key={i + 'i'} className="num border-b border-hairline py-2.5 text-right text-[13px] text-t2">{fmtNum(b.interactions)}</div>,
          <div key={i + 'e'} className="num border-b border-hairline py-2.5 text-right text-[13px] font-bold text-fire">{b.engagement.toFixed(2)}%</div>,
        ])}
      </div>
      <p className="mt-3 text-[12px] leading-[18px] text-t3">Numbers only, no names: we infer, we don't accuse.</p>
    </Sheet>
  )
}

const BIZ = [
  { key: 'cafe', label: 'Café', cat: 'food and drink', word: 'food' },
  { key: 'salon', label: 'Salon', cat: 'beauty and fashion', word: 'beauty' },
  { key: 'gym', label: 'Gym', cat: 'fitness and wellness', word: 'fitness' },
  { key: 'hotel', label: 'Hotel & tours', cat: 'places and travel', word: 'places' },
]
// One practical action per trend, written from what its captions show. uae = the UAE trend on the same subject.
const MOVES: Record<string, { move: string; uae?: string }> = {
  'loaded-chocolate-desserts': { move: 'Film your most over-filled chocolate bake being cut open, and post it.' },
  'must-eat-in-my-city': { move: 'Post your signature dish with #musteatinmycity and ask regulars to tag you.' },
  'restaurant-worker-skits': { move: 'Let your baristas film a short skit about a moment every shift knows.' },
  'ground-beef-dinners': { move: 'Post a quick dish from your kitchen with the full ingredient list in the caption.' },
  'dubai-hairstylists-at-work': { move: 'Film a cut or blowout from start to finish and tag it #dubaihairstylist.' },
  'uae-wedding-looks': { move: 'Post a bridal look you did, plus one for the mother of the bride or groom.' },
  'zara-winter-hauls': { move: 'Style a client around a new winter outfit and film the full look.' },
  'makeup-therapy-routines': { move: 'Film a calm start-to-finish makeup session and list every product in the caption.' },
  'hyrox-dubai-race-weekend': { move: "Share your members' race photos and relay results with #hyroxdubai." },
  'hyrox-race-day': { move: 'Ask members who raced for their finish times and first-timer stories, then repost them.', uae: 'hyrox-dubai-race-weekend' },
  'abu-dhabi-grand-prix': { move: "Repost your guests' trackside and paddock clips from race weekend." },
  'dubai-skyline-views': { move: 'Film the skyline from your own rooftop, room or tour stop at sunrise.' },
  'uae-outdoor-evening-escapes': { move: 'Post a cool-evening outing you offer, such as a beach BBQ, camping or stargazing.' },
  'adventure-motorbike-trips': { move: 'Film an off-road route your guests can take, from the trail itself.' },
}

// A global trend already has a foothold in the UAE if a UAE trend covers the same subject or one of its videos came from a UAE search.
const uaeSet = new Set(uaeIds as string[])
function inUAE(t: Trend): boolean {
  const m = MOVES[t.id]
  return (!!m?.uae && data.trends.some((x) => x.id === m.uae && x.region === 'UAE')) || t.videos.some((v) => uaeSet.has(v.id))
}

export function briefText(t: Trend): string {
  const m = MOVES[t.id]
  const also = inUAE(t)
  const tag = t.region === 'UAE' ? 'Catching fire in the UAE' : also ? 'Also starting in the UAE' : 'Not in the UAE yet'
  const head = [t.name, `${fmtMult(t.multiple)} breakout`, `${fmtNum(t.totalViews)} views`, `${t.creators} creators`, tag].join(SEP)
  return `${head}.${m ? ` Your move: ${m.move}` : ''} Found with EARLY.`
}

function BriefItem({ t, abroad, onOpen }: { t: Trend; abroad?: boolean; onOpen: () => void }) {
  const top = [...t.videos].sort((a, b) => (b.multiple ?? 0) - (a.multiple ?? 0))[0]
  const m = MOVES[t.id]
  const also = abroad && inUAE(t)
  const fire = t.lane === 'catching-fire'
  return (
    <button onClick={onOpen} className="press w-full rounded-2xl bg-surface p-3.5 text-left active:bg-elevated" style={{ border: `1px solid ${fire ? '#FF5A1F40' : '#27272E'}` }}>
      {abroad && (
        <span className="micro mb-2.5 inline-block rounded-full px-2 py-1" style={also ? { background: '#34D3991F', color: '#34D399' } : { background: '#26262D', color: '#FAFAFA' }}>{also ? 'Also starting in the UAE' : 'Not in the UAE yet'}</span>
      )}
      <div className="flex gap-3">
        {top && <Tile src={top.thumb} platform={top.platform} className="flex-none" style={{ width: 52, height: 72, borderRadius: 10 }} />}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="clamp2 text-[15px] font-semibold leading-5 text-t1">{t.name}</div>
            <span className={`num flex-none text-[20px] font-bold leading-6 ${fire ? 'fire-text' : 'text-t1'}`}>{fmtMult(t.multiple)}</span>
          </div>
          <div className="mt-1 text-[12px] leading-4 text-t2"><span className="num font-bold text-t1">{t.creators}</span> creators{SEP}<span className="num font-bold text-t1">{fmtNum(t.totalViews)}</span> views</div>
          {top && <div className="mt-1 truncate text-[12px] leading-4 text-t3">Top: @{top.handle}{SEP}{PLATFORM_NAME[top.platform]}</div>}
        </div>
      </div>
      {m && (
        <div className="mt-3 rounded-xl bg-elevated px-3 py-2.5">
          <div className="micro text-fire">Your move</div>
          <p className="mt-1 text-[13px] leading-5 text-t1">{m.move}</p>
        </div>
      )}
    </button>
  )
}

const uaeCount = (cat: string) => data.trends.filter((t) => t.category === cat && t.region === 'UAE').length
const DEFAULT_BIZ = BIZ.reduce((best, b) => (uaeCount(b.cat) > uaeCount(best.cat) ? b : best), BIZ[0])

export function Business({ inert, hidden, onOpen }: { hidden: boolean; inert: boolean; onOpen: (t: Trend) => void }) {
  const [biz, setBiz] = useState(DEFAULT_BIZ)
  const inCat = data.trends.filter((t) => t.category === biz.cat).sort((a, b) => b.multiple - a.multiple)
  const near = inCat.filter((t) => t.region === 'UAE')
  const abroad = inCat.filter((t) => t.region === 'global')
  return (
    <div inert={inert} className="noscroll absolute inset-0 overflow-y-auto px-5 pb-10" style={{ visibility: hidden ? 'hidden' : undefined }}>
      <header className="pt-5">
        <h1 className="text-[24px] font-bold leading-[30px]">Your weekly trend brief</h1>
        <p className="mt-1 text-[13px] text-t2">UAE{SEP}<span className="num">{today()}</span></p>
      </header>
      <div role="tablist" aria-label="Business type" className="noscroll -mx-5 mt-4 flex gap-2 overflow-x-auto px-5">
        {BIZ.map((b) => {
          const on = b.key === biz.key
          return <button key={b.key} role="tab" aria-selected={on} onClick={() => setBiz(b)} className={`press h-9 flex-none rounded-full px-3.5 text-[13px] font-medium ${on ? 'bg-t1 text-canvas' : 'border border-hairline bg-surface text-t2'}`}>{b.label}</button>
        })}
      </div>
      <div className="flex flex-col">
        <section className="mt-7" style={{ order: near.length ? 1 : 2 }}>
          <h2 className="flex items-center gap-1.5 text-[18px] font-semibold leading-6">{Icon.flame} Catching fire near you</h2>
          {near.length ? <div className="mt-3 flex flex-col gap-3">{near.map((t) => <BriefItem key={t.id} t={t} onOpen={() => onOpen(t)} />)}</div>
            : <p className="mt-2 text-[13px] leading-5 text-t2">Nothing in {biz.word} is catching fire in the UAE this week.</p>}
        </section>
        <section className="mt-7" style={{ order: near.length ? 2 : 1 }}>
          <h2 className="text-[18px] font-semibold leading-6">Taking off abroad</h2>
          {abroad.length ? <div className="mt-3 flex flex-col gap-3">{abroad.map((t) => <BriefItem key={t.id} t={t} abroad onOpen={() => onOpen(t)} />)}</div>
            : <p className="mt-2 text-[13px] leading-5 text-t2">Nothing in {biz.word} is taking off abroad this week.</p>}
        </section>
      </div>
      <p className="mt-8 text-[12px] leading-[18px] text-t3">This brief arrives every Monday on the Business plan{SEP}AED 180 a month.</p>
    </div>
  )
}
