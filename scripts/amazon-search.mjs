// Search Amazon.in and print top results (ASIN, price, title). Usage: node scripts/amazon-search.mjs "query" ["query2" ...]
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
for (const q of process.argv.slice(2)) {
  const html = await (await fetch('https://www.amazon.in/s?k=' + encodeURIComponent(q), { headers: { 'User-Agent': UA, 'Accept-Language': 'en-IN,en;q=0.9' } })).text()
  console.log('== ' + q)
  const blocks = html.split('data-component-type="s-search-result"').slice(1)
  for (const b of blocks.slice(0, 5)) {
    const asin = (b.match(/data-asin="([A-Z0-9]{10})"/) || [])[1]
    const title = ((b.match(/<h2[^>]*>([\s\S]*?)<\/h2>/) || [])[1] || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
    const price = (b.match(/a-price-whole">([\d,]+)/) || [])[1] || '-'
    if (asin) console.log(`   ${asin} ₹${price} | ${title.slice(0, 115)}`)
  }
  await new Promise((r) => setTimeout(r, 2000))
}
