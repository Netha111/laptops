import type { Rating } from '@/lib/engine/score'
import type { Laptop } from '@/types/laptop'

export const RATING_STYLE: Record<Rating, string> = {
  Great: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-900',
  Good: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-900',
  Okay: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-900',
  Weak: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-900',
}

const BAR_COLOR: Record<Rating, string> = {
  Great: 'bg-emerald-600',
  Good: 'bg-blue-600',
  Okay: 'bg-amber-500',
  Weak: 'bg-rose-500',
}

export function ratingFromScore(score: number): Rating {
  return score >= 78 ? 'Great' : score >= 60 ? 'Good' : score >= 42 ? 'Okay' : 'Weak'
}

export function RatingPill({ rating }: { rating: Rating }) {
  return <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${RATING_STYLE[rating]}`}>{rating}</span>
}

export function Bar({ value, rating }: { value: number; rating?: Rating }) {
  const r = rating ?? ratingFromScore(value)
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-muted" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
      <span className={`block h-full rounded-full ${BAR_COLOR[r]}`} style={{ width: `${Math.max(4, Math.min(100, value))}%` }} />
    </div>
  )
}

/** Score out of 10 with one decimal, the way people talk about it. */
export function outOf10(score: number): string {
  return (Math.round(score) / 10).toFixed(1)
}

export function LaptopImage({ laptop, className = '' }: { laptop: Pick<Laptop, 'image_url' | 'name' | 'brand'>; className?: string }) {
  if (laptop.image_url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={laptop.image_url} alt={laptop.name} loading="lazy" decoding="async" className={`h-full w-full object-contain ${className}`} />
  }
  return (
    <div className={`flex h-full w-full flex-col items-center justify-center gap-1 bg-gradient-to-br from-slate-50 to-slate-100 text-slate-400 dark:from-slate-900 dark:to-slate-800 ${className}`} aria-label={laptop.name}>
      <svg viewBox="0 0 64 40" className="h-10 w-16" aria-hidden>
        <rect x="10" y="3" width="44" height="28" rx="3" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d="M4 35h56l-4 3H8z" fill="currentColor" />
      </svg>
      <span className="text-xs font-semibold uppercase tracking-wide">{laptop.brand}</span>
    </div>
  )
}

export const USE_LABEL: Record<string, string> = {
  'video-editing': 'Video editing',
  programming: 'Coding',
  gaming: 'Gaming',
  general: 'Everyday',
  business: 'Office',
  'ai-ml': 'AI / ML',
  design: 'Design',
  content: 'Content creation',
  students: 'Students',
}
