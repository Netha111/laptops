const AMAZON_TAG = 'netha-21'

/** Make sure every Amazon link carries our affiliate tag. Safe on server and client. */
export function withAffiliate(url: string): string {
  try {
    const u = new URL(url)
    if (/(^|\.)amazon\.in$/i.test(u.hostname) && !u.searchParams.get('tag')) {
      u.searchParams.set('tag', AMAZON_TAG)
      return u.toString()
    }
  } catch {
    /* keep original */
  }
  return url
}
