// Today's Amazon.in price, MRP and discount for every buyable laptop. Usage: node scripts/deals.mjs <buy.json> <out.json>
import fs from 'node:fs'
const [inF, outF] = process.argv.slice(2)
const rows = JSON.parse(fs.readFileSync(inF, 'utf8'))
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
const out = []
for (const r of rows) {
  const asin = (r.url.match(/\/dp\/([A-Z0-9]{10})/) || [])[1]
  if (!asin) continue
  try {
    const h = await (await fetch('https://www.amazon.in/dp/' + asin, { headers: { 'User-Agent': UA, 'Accept-Language': 'en-IN,en;q=0.9' } })).text()
    const price = Number(((h.match(/class="a-price-whole">([\d,]+)/) || [])[1] || '0').replace(/,/g, ''))
    const mrp = Number(((h.match(/M\.R\.P\.:[\s\S]{0,300}?₹([\d,]+)/) || h.match(/a-text-price[^>]*>[\s\S]{0,80}?₹([\d,]+)/) || [])[1] || '0').replace(/,/g, ''))
    const pct = Number((h.match(/savingsPercentage[^>]*>\s*-?(\d+)%/) || [])[1] || (mrp && price ? Math.round((1 - price / mrp) * 100) : 0))
    const stock = /id="availability"[\s\S]{0,400}?(In stock|Only \d+ left)/i.test(h)
    const deal = /Limited time deal|Deal of the Day|Christmas|Year End|Lightning/i.exec(h)?.[0] || ''
    const rating = (h.match(/([\d.]+) out of 5 stars/) || [])[1] || ''
    const reviews = (h.match(/id="acrCustomerReviewText"[^>]*>\s*([\d,]+)/) || [])[1] || ''
    const bank = /Bank Offer|instant discount/i.test(h)
    out.push({ ...r, asin, price_live: price, mrp, pct, stock, deal, rating, reviews, bank })
    console.log(`${pct}% off ₹${price} (MRP ₹${mrp}) ${stock ? '' : 'OOS '}${deal} ★${rating} (${reviews}) | ${r.name}`)
  } catch (e) { console.log('ERR', r.slug) }
  await new Promise((res) => setTimeout(res, 1300 + Math.random() * 1200))
}
fs.writeFileSync(outF, JSON.stringify(out, null, 2))
