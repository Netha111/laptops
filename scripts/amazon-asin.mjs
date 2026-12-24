// Read Amazon.in product pages: title, stock, price. Usage: node scripts/amazon-asin.mjs ASIN [ASIN...]
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
for (const a of process.argv.slice(2)) {
  const r = await fetch('https://www.amazon.in/dp/' + a, { headers: { 'User-Agent': UA, 'Accept-Language': 'en-IN,en;q=0.9' } })
  const h = await r.text()
  const t = ((h.match(/<span id="productTitle"[^>]*>([^<]*)/) || [])[1] || '').replace(/\s+/g, ' ').trim()
  const stock = /id="availability"[\s\S]{0,400}?(In stock|Only \d+ left[^<]*)/i.exec(h)?.[1] || (/Currently unavailable/i.test(h) ? 'UNAVAILABLE' : '?')
  const p = (h.match(/class="a-price-whole">([\d,]+)/) || [])[1] || '-'
  const img = (h.match(/"hiRes":"(https:[^"]+)"/) || h.match(/id="landingImage"[^>]*src="([^"]+)"/) || [])[1] || ''
  console.log(`${a} ${r.status} ${stock} ₹${p} | ${t.slice(0, 150)}${img ? '\n      img ' + img : ''}`)
  await new Promise((r) => setTimeout(r, 1800))
}
