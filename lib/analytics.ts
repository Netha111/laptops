/**
 * GA4 event tracking. gtag is a FUNCTION: gtag('event', name, params).
 * (The old version called window.gtag.event(...), which silently did nothing.)
 *
 * Mark these as Key events in GA4 > Admin > Events:
 *   buy_click, quiz_complete, check_laptop
 */
declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
    dataLayer?: unknown[]
  }
}

export type EventName =
  | 'buy_click'
  | 'quiz_start'
  | 'quiz_complete'
  | 'quick_pick'
  | 'check_laptop'
  | 'share_whatsapp'
  | 'spec_explain_open'
  | 'chat_open'
  | 'compare_open'

export function track(name: EventName, params: Record<string, string | number | boolean | undefined> = {}) {
  if (typeof window === 'undefined') return
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, params)
    } else {
      // GA not loaded yet: queue it so nothing is lost.
      window.dataLayer = window.dataLayer || []
      window.dataLayer.push({ event: name, ...params })
    }
  } catch {
    /* never break the page for analytics */
  }
}

export function storeFromUrl(url: string): string {
  if (/amazon|amzn\.to/i.test(url)) return 'amazon'
  if (/flipkart|fktr\.in/i.test(url)) return 'flipkart'
  if (/croma/i.test(url)) return 'croma'
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return 'other'
  }
}
