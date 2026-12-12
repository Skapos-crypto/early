import raw from '../data/trends.json'

export type Platform = 'tiktok' | 'instagram' | 'youtube'
export interface Video {
  id: string; platform: Platform; url: string; handle: string; displayName: string | null
  followers: number | null; views: number | null; likes: number | null; comments: number | null; shares: number | null
  multiple: number | null; publishedAt: string | null; caption: string | null; thumb: string | null; avatar: string | null; duration: number | null
}
export interface Trend {
  id: string; name: string; category: string; region: 'global' | 'UAE'; lane: 'catching-fire' | 'everywhere'
  whySpreading: string; multiple: number; creators: number; totalViews: number; platforms: string[]
  firstSeen: string; spread: { date: string; views: number }[]; videos: Video[]
}
interface Data {
  generatedAt: string; window: { from: string; to: string }
  stats: { searches: { name: string; totalCount: number }[]; fetched: number; unique?: number; kept: number; boostsDropped: number }
  trends: Trend[]
}
export const data = raw as unknown as Data

// Paged searches (…_offset0, …_offset100) repeat the same totalCount, so count each query once.
export const totalVideos = (() => {
  const seen = new Map<string, number>()
  for (const s of data.stats.searches) seen.set(s.name.replace(/_offset\d+$/, ''), s.totalCount)
  return [...seen.values()].reduce((a, b) => a + b, 0)
})()

export const CATS: { key: string; label: string }[] = [
  { key: 'food and drink', label: 'Food' },
  { key: 'beauty and fashion', label: 'Beauty' },
  { key: 'places and travel', label: 'Places' },
  { key: 'fitness and wellness', label: 'Fitness' },
  { key: 'home and lifestyle', label: 'Home' },
]

const trim = (s: string) => s.replace(/\.0$/, '')
export function fmtMult(m: number): string {
  if (m >= 1000) return trim((m / 1000).toFixed(1)) + 'Kx'
  if (m >= 10) return Math.round(m) + 'x'
  return m.toFixed(1) + 'x'
}
export function fmtNum(n: number): string {
  if (n < 1000) return String(Math.round(n))
  if (n < 1e6) return (n < 99950 ? trim((n / 1e3).toFixed(1)) : Math.round(n / 1e3)) + 'K'
  return (n < 99.95e6 ? trim((n / 1e6).toFixed(1)) : Math.round(n / 1e6)) + 'M'
}
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export function fmtDate(iso: string): string {
  const [, m, d] = iso.slice(0, 10).split('-').map(Number)
  return `${MONTHS[m - 1]} ${d}`
}
export function today(): string {
  const d = new Date()
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`
}
const inlined = (window as unknown as { __EARLY_ASSETS__?: Record<string, string> }).__EARLY_ASSETS__
export const asset = (p: string) => inlined?.[p] ?? import.meta.env.BASE_URL + p
export const SEP = ' · '
export const PLATFORM_NAME: Record<string, string> = { tiktok: 'TikTok', instagram: 'Instagram', youtube: 'YouTube' }
export const PLATFORM_TAG: Record<string, string> = { tiktok: 'TT', instagram: 'IG', youtube: 'YT' }
