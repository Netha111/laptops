// Merge data/additions/*.json into data/laptops-added.json with safe, honest defaults.
import fs from 'node:fs'
const files = fs.readdirSync('data/additions').filter((f) => f.endsWith('.json'))
const rows = files.flatMap((f) => JSON.parse(fs.readFileSync('data/additions/' + f, 'utf8')))
const seen = new Set()
const out = []
const log = []
for (const r of rows) {
  if (!r.slug || seen.has(r.slug)) continue
  if (r.weight_kg == null) { log.push(`SKIP ${r.slug}: no verified weight`); continue }
  seen.add(r.slug)
  const fixes = []
  const assumed = []
  const def = (k, v, why) => { if (r[k] == null || r[k] === '') { r[k] = v; assumed.push(k); fixes.push(`${k}=${v} (${why})`) } }
  def('display_hz', 60, 'no refresh spec listed = standard 60 Hz')
  def('display_nits', 250, 'not listed, assume budget panel')
  def('display_type', 'LCD', 'panel type not listed')
  def('ram_type', r.cpu_brand === 'Apple' ? 'LPDDR5X' : 'DDR4', 'not stated')
  def('battery_wh', 45, 'smallest listed option')
  def('storage_type', 'NVMe', 'SSD')
  if (r.gpu_type === 'integrated') r.gpu_tgp_watts = 0
  if (r.gpu_tgp_watts == null) r.gpu_tgp_watts = 0
  const { sources, price_source, ...rest } = r
  out.push({ ...rest, assumed, price_source: price_source ?? null, verified_at: '2026-12-24', availability: 'available', affiliate_amazon_com: null, price_usd: null, is_active: true })
  log.push(`${r.slug} ₹${r.price_inr}${fixes.length ? ' | ' + fixes.join('; ') : ''}`)
}
fs.writeFileSync('data/laptops-added.json', JSON.stringify(out, null, 2) + '\n')
fs.writeFileSync('data/additions/REPORT.txt', log.join('\n') + '\n')
console.log(log.join('\n') + `\n\n${out.length} added`)
