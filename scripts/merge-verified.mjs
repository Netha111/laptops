// Merge agent verification batches (data/verify/batch-*.json) into data/laptops-verified.json.
// Usage: node scripts/merge-verified.mjs <path-to-current-db-export.json> <audit.tsv>
// Rules:
//  - images: only used if the URL actually loads (checked here with fetch)
//  - links: keep an existing working affiliate link (tagged amazon, amzn.to, fktr.in); else use the verified store URL
//  - spec fixes: only applied when confidence is high or medium
import fs from 'node:fs'
import path from 'node:path'

const [dbFile, auditFile] = process.argv.slice(2)
const db = JSON.parse(fs.readFileSync(dbFile, 'utf8'))
const audit = Object.fromEntries(
  (auditFile && fs.existsSync(auditFile) ? fs.readFileSync(auditFile, 'utf8').trim().split('\n') : []).map((l) => {
    const [slug, link] = l.split('\t')
    return [slug, link.replace('link:', '')]
  })
)
const dir = path.resolve('data/verify')
const rows = fs.readdirSync(dir).filter((f) => /^batch-\d+\.json$/.test(f)).flatMap((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))

const SPEC_FIELDS = ['cpu_model', 'gpu_model', 'gpu_tgp_watts', 'ram_gb', 'ram_type', 'storage_gb', 'display_size', 'display_type', 'display_hz', 'display_nits', 'display_color_gamut', 'battery_wh', 'weight_kg']
const isAffiliate = (u) => !!u && (/amzn\.to|fktr\.in/i.test(u) || /amazon\.in.*tag=netha-21/i.test(u))

async function loads(url) {
  if (!url) return false
  try {
    const r = await fetch(url, { method: 'GET', headers: { 'User-Agent': 'Mozilla/5.0' }, redirect: 'follow' })
    const ct = r.headers.get('content-type') || ''
    return r.ok && ct.startsWith('image/')
  } catch {
    return false
  }
}

const out = []
const report = []
for (const v of rows) {
  const cur = db.find((l) => l.slug === v.slug)
  if (!cur) continue
  const o = { slug: v.slug, verified_at: '2026-12-24', availability: v.status ?? 'available' }
  const notes = []

  if (typeof v.price_inr === 'number' && v.price_inr > 5000) {
    o.price_inr = Math.round(v.price_inr)
    o.price_source = v.price_source_name || v.price_source_url || null
    if (cur.price_inr && Math.abs(v.price_inr - cur.price_inr) / cur.price_inr > 0.03) notes.push(`price ${cur.price_inr} -> ${o.price_inr}`)
  }

  // Links: the verified product page wins (most old links were dead or wrong model).
  // Discontinued laptops point to their current replacement instead.
  if (v.status === 'discontinued' || v.status === 'not_found') {
    if (v.successor?.url) { o.affiliate_amazon_in = v.successor.url; notes.push('link -> successor') }
  } else if (v.buy_url) {
    if (v.buy_url !== cur.affiliate_amazon_in) notes.push(`link -> ${v.buy_url}`)
    o.affiliate_amazon_in = v.buy_url
  } else if (!(isAffiliate(cur.affiliate_amazon_in) && audit[v.slug] === '200')) {
    notes.push('NO WORKING LINK')
  }

  if (v.image_url && (await loads(v.image_url))) {
    if (!cur.image_url) notes.push('image added')
    else if (cur.image_url !== v.image_url) notes.push('image replaced')
    o.image_url = v.image_url
  } else if (v.image_url) {
    notes.push('image rejected (did not load)')
  }

  if (v.spec_fixes && (v.confidence === 'high' || v.confidence === 'medium')) {
    for (const [k, val] of Object.entries(v.spec_fixes)) {
      if (SPEC_FIELDS.includes(k) && val !== null && val !== undefined && val !== '') {
        o[k] = val
        notes.push(`${k}: ${cur[k]} -> ${val}`)
      }
    }
  }

  if (v.successor && v.successor.name) o.successor = { name: v.successor.name, price_inr: v.successor.price_inr ?? null, url: v.successor.url ?? null }
  out.push(o)
  report.push(`${v.slug} [${o.availability}, ${v.confidence}] ${notes.join('; ') || 'no change'}`)
}

fs.writeFileSync('data/laptops-verified.json', JSON.stringify(out, null, 2) + '\n')
fs.writeFileSync('data/verify/REPORT.txt', report.join('\n') + '\n')
console.log(report.join('\n'))
console.log(`\n${out.length} laptops merged`)
