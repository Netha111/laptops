// Find elements wider than the viewport. Usage: node scripts/overflow-check.mjs <url> <width>
import { spawn } from 'node:child_process'
const [url, width = '1080'] = process.argv.slice(2)
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--remote-debugging-port=9333', `--window-size=${width},900`, '--user-data-dir=' + process.env.TEMP + '/lt-cdp', 'about:blank'])
await new Promise((r) => setTimeout(r, 2500))
const tabs = await (await fetch('http://127.0.0.1:9333/json')).json()
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl)
let id = 0
const call = (method, params = {}) => new Promise((res) => { const i = ++id; const h = (e) => { const m = JSON.parse(e.data); if (m.id === i) { ws.removeEventListener('message', h); res(m.result) } }; ws.addEventListener('message', h); ws.send(JSON.stringify({ id: i, method, params })) })
await new Promise((r) => ws.addEventListener('open', r))
await call('Emulation.setDeviceMetricsOverride', { width: Number(width), height: 900, deviceScaleFactor: 1, mobile: Number(width) < 600 })
await call('Page.navigate', { url })
await new Promise((r) => setTimeout(r, 5000))
const r = await call('Runtime.evaluate', { returnByValue: true, expression: `(() => { const vw = document.documentElement.clientWidth; const out = []; for (const el of document.querySelectorAll('body *')) { const b = el.getBoundingClientRect(); if (b.right > vw + 1 && b.width > 0) out.push((el.tagName + '.' + (el.className?.baseVal ?? el.className ?? '')).slice(0, 90) + ' right=' + Math.round(b.right)) } return { vw, scrollW: document.documentElement.scrollWidth, over: out.slice(0, 8) } })()` })
console.log(width, JSON.stringify(r.result.value, null, 1))
ws.close(); chrome.kill()
