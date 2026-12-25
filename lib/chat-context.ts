import { getBuyableLaptops } from '@/lib/data'
import { rankForUser, formatINR, type FinderInput, type UseAnswer } from '@/lib/engine/score'

/** Read a rupee budget out of a chat message: "50k", "50,000", "1.2 lakh", "1 lakh 20 thousand". */
export function parseBudget(text: string): number | null {
  const t = text.toLowerCase().replace(/,/g, '')
  const lakhK = t.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lac|l)\s*(\d+)\s*(?:k|thousand)/)
  if (lakhK) return Math.round(parseFloat(lakhK[1]) * 100000 + parseInt(lakhK[2]) * 1000)
  const lakh = t.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lac)\b/)
  if (lakh) return Math.round(parseFloat(lakh[1]) * 100000)
  const k = t.match(/(\d+(?:\.\d+)?)\s*(?:k|thousand)\b/)
  if (k) return Math.round(parseFloat(k[1]) * 1000)
  const n = t.match(/(?:₹|rs\.?|inr|under|below|budget|within)\s*(\d{5,7})/) || t.match(/\b(\d{5,6})\b/)
  return n ? parseInt(n[1]) : null
}

function parseUse(t: string): Pick<FinderInput, 'use' | 'branch' | 'software'> {
  const s = t.toLowerCase()
  const software: string[] = []
  if (/autocad|solidworks|catia/.test(s)) software.push('autocad')
  if (/premiere|davinci|editing/.test(s)) software.push('premiere')
  if (/gta|cyberpunk|aaa/.test(s)) software.push('gta')
  const use: UseAnswer = /gam(e|ing)|valorant|gta|bgmi/.test(s) ? 'gaming'
    : /edit|premiere|davinci|youtube|reels/.test(s) ? 'editing'
    : /design|photoshop|figma/.test(s) ? 'design'
    : /cod(e|ing)|program|developer|cse|it student/.test(s) ? 'coding'
    : /office|excel|work|job|tally|business/.test(s) ? 'office'
    : /mechanical|civil|autocad|solidworks|engineering/.test(s) ? 'college'
    : /student|college|study/.test(s) ? 'college'
    : 'everyday'
  const branch = /mechanical/.test(s) ? 'mech' : /civil/.test(s) ? 'civil' : /cse|computer science/.test(s) ? 'cse' : use === 'college' ? 'other' : undefined
  return { use, branch, software }
}

/** Verified, in-stock laptops that fit the message, formatted for the model. */
export async function chatProductContext(message: string): Promise<string> {
  const laptops = await getBuyableLaptops()
  const budget = parseBudget(message) ?? 150000
  const input: FinderInput = { ...parseUse(message), budget, stretch: true, carry: 'sometimes', os: /mac|apple/i.test(message) ? 'mac' : 'any' }
  const ranked = rankForUser(laptops, input).all.slice(0, 8)
  const month = new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
  if (!ranked.length) return `No laptop in the Laptick list fits a budget of ${formatINR(budget)} for this use right now (${month}).`
  return ranked
    .map((r, i) => `${i + 1}. ${r.laptop.name} | ${formatINR(r.laptop.price_inr)} (${month}) | ${r.cpu.label}, ${r.cpu.cores} cores | ${r.gpu.dedicated ? `${r.gpu.label}${r.laptop.gpu_tgp_watts ? ` ${r.laptop.gpu_tgp_watts}W` : ''}` : 'integrated graphics'} | ${r.laptop.ram_gb} GB RAM | ${r.laptop.weight_kg} kg | match ${r.matchPct}% | why: ${r.reasons[0] ?? ''} | weakness: ${r.weakness} | page: https://www.laptick.com/laptops/${r.laptop.slug}`)
    .join('\n')
}

/** Plain answer built only from verified picks, used when the AI model is unavailable. */
export function dataOnlyReply(context: string): string {
  const lines = context.split('\n').filter((l) => /^\d+\./.test(l)).slice(0, 3)
  if (!lines.length) {
    return `I could not find a laptop in our verified list for that yet. Try telling me your budget and what you will use it for (for example: "college, 60k" or "gaming under 1.2 lakh"), or use Find my laptop: https://www.laptick.com/find-my-laptop`
  }
  const picks = lines.map((l) => {
    const p = l.split(' | ')
    const name = p[0].replace(/^\d+\.\s*/, '')
    const why = (p.find((s) => s.startsWith('why: ')) ?? '').replace('why: ', '')
    const weak = (p.find((s) => s.startsWith('weakness: ')) ?? '').replace('weakness: ', '')
    const page = (p.find((s) => s.startsWith('page: ')) ?? '').replace('page: ', '')
    return `**${name}** at ${p[1]?.split(' (')[0] ?? ''}\n- ${why}\n- Watch out: ${weak}\n- Details: ${page}`
  })
  return `Here are the best matches from our verified, in-stock list:\n\n${picks.join('\n\n')}\n\nFor picks matched to your exact branch, software and budget, try https://www.laptick.com/find-my-laptop`
}
