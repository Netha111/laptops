'use client'

import { ExternalLink } from 'lucide-react'
import { track, storeFromUrl } from '@/lib/analytics'

const STORE_LABEL: Record<string, string> = {
  amazon: 'Check price on Amazon',
  flipkart: 'Check price on Flipkart',
  croma: 'Check price on Croma',
}

export function BuyButton({
  url,
  slug,
  price,
  placement,
  variant = 'primary',
  className = '',
}: {
  url: string | null | undefined
  slug: string
  price: number
  placement: string
  variant?: 'primary' | 'outline'
  className?: string
}) {
  if (!url) {
    return (
      <span className={`inline-flex w-full items-center justify-center rounded-xl border border-dashed px-4 py-3 text-sm text-muted-foreground ${className}`}>
        Store link coming soon
      </span>
    )
  }
  const store = storeFromUrl(url)
  const base =
    variant === 'primary'
      ? 'bg-primary text-primary-foreground hover:opacity-90'
      : 'border border-border bg-card text-foreground hover:border-primary'
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer sponsored"
      onClick={() => track('buy_click', { store, slug, price, placement })}
      className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${base} ${className}`}
    >
      {STORE_LABEL[store] ?? 'Check price'}
      <ExternalLink className="h-4 w-4 opacity-80" aria-hidden />
    </a>
  )
}
