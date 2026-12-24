'use client'

import { ShoppingBag } from 'lucide-react'
import { track, storeFromUrl } from '@/lib/analytics'
import { withAffiliate } from '@/lib/affiliate'

const STORE_NAME: Record<string, string> = {
  amazon: 'Amazon.in',
  flipkart: 'Flipkart',
  croma: 'Croma',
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
  const href = withAffiliate(url)
  const storeName = STORE_NAME[store] ?? store.replace(/^in\.store\./, '').replace(/\.com$/, '')
  const base =
    variant === 'primary'
      ? 'bg-primary text-primary-foreground hover:opacity-90'
      : 'border border-border bg-card text-foreground hover:border-primary'
  return (
    <div className={className}>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer sponsored"
        onClick={() => track('buy_click', { store, slug, price, placement })}
        className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${base}`}
      >
        <ShoppingBag className="h-4 w-4" aria-hidden />
        Buy now
      </a>
      <p className="mt-1 text-center text-[11px] text-muted-foreground">on {storeName} · affiliate link</p>
    </div>
  )
}
