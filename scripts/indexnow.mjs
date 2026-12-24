// Tell Bing (and through it ChatGPT search + Copilot), Yandex, Seznam and Naver about new/updated pages.
// Usage: node scripts/indexnow.mjs            -> submits every URL in the live sitemap
//        node scripts/indexnow.mjs <url> ...  -> submits only those URLs
const KEY = 'e82e079021cea52ddbfbc01e743a98b6'
const HOST = 'www.laptick.com'
let urls = process.argv.slice(2)
if (!urls.length) {
  const xml = await (await fetch('https://' + HOST + '/sitemap.xml')).text()
  urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
}
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: 'https://' + HOST + '/' + KEY + '.txt', urlList: urls.slice(0, 10000) }),
})
console.log('IndexNow', res.status, urls.length, 'urls')
