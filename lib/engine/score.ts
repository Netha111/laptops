/**
 * Laptick scoring engine (rule based, zero AI cost per visit).
 *
 * 1. Every spec becomes a 0-100 sub-score (lib/engine/hardware.ts for CPU/GPU).
 * 2. Sub-scores combine into "fit" scores per category (gaming, coding, CAD...).
 * 3. The finder turns quiz answers into weights + hard rules and ranks laptops.
 * 4. Reasons and weaknesses are written from the sub-scores, in plain words.
 */
import type { Laptop } from '@/types/laptop'
import { getCpu, getGpu, type CpuInfo, type GpuInfo } from './hardware'

export type Category =
  | 'gaming'
  | 'coding'
  | 'engineering'
  | 'editing'
  | 'design'
  | 'student'
  | 'office'
  | 'ai'

export const CATEGORY_LABEL: Record<Category, string> = {
  gaming: 'Gaming',
  coding: 'Coding',
  engineering: 'Engineering / CAD',
  editing: 'Video editing',
  design: 'Design & photos',
  student: 'College & daily carry',
  office: 'Office & business',
  ai: 'AI / ML',
}

export const CATEGORY_HINT: Record<Category, string> = {
  gaming: 'Graphics power, high refresh screen, cooling',
  coding: 'Fast single core, enough RAM, battery',
  engineering: 'AutoCAD, SolidWorks, MATLAB: fast cores + RAM + graphics',
  editing: 'Premiere / DaVinci: many cores, graphics, RAM, colour accurate screen',
  design: 'Photoshop / Figma: colour accurate bright screen',
  student: 'Light, long battery, snappy for notes, classes and coding',
  office: 'Battery, weight, bright screen, reliable',
  ai: 'Graphics memory, lots of RAM, many cores',
}

export interface SubScores {
  cpuSingle: number
  cpuMulti: number
  gpu: number
  ram: number
  storage: number
  refresh: number
  colour: number
  brightness: number
  battery: number
  portability: number
}

export interface Analysis {
  laptop: Laptop
  cpu: CpuInfo
  gpu: GpuInfo
  sub: SubScores
  fit: Record<Category, number>
  /** RAM soldered to the board (cannot add more later) */
  ramSoldered: boolean
  bestCategory: Category
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)))

/** Linear interpolation through points [[x, score], ...] */
function curve(x: number, pts: [number, number][]): number {
  if (x <= pts[0][0]) return pts[0][1]
  for (let i = 1; i < pts.length; i++) {
    const [x1, y1] = pts[i]
    const [x0, y0] = pts[i - 1]
    if (x <= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0)
  }
  return pts[pts.length - 1][1]
}

export function analyse(l: Laptop): Analysis {
  const cpu = getCpu(l.cpu_model, l.cpu_brand)
  const gpu = getGpu(l)
  const isApple = l.cpu_brand === 'Apple' || cpu.klass === 'apple'
  const ramSoldered = /^LP/i.test(l.ram_type) || isApple

  // Soldered 8 GB can never be upgraded: a real long-term limit, so it scores lower.
  const ram = curve(l.ram_gb, [[4, 10], [8, 40], [16, 75], [24, 86], [32, 96], [64, 100]]) - (ramSoldered && l.ram_gb <= 8 ? 15 : 0)
  const storage = curve(l.storage_gb, [[256, 35], [512, 65], [1000, 88], [2000, 100]]) - (l.storage_type === 'SATA' ? 15 : 0)
  const refresh = curve(l.display_hz, [[60, 35], [90, 55], [120, 72], [144, 85], [165, 95], [240, 100]])
  let colour: number
  if (l.display_color_gamut && l.display_color_gamut > 0) {
    colour = curve(l.display_color_gamut, [[45, 20], [60, 40], [72, 55], [90, 75], [100, 90], [130, 100]])
  } else if (l.display_type === 'OLED' || l.display_type === 'Mini-LED' || l.display_type === 'AMOLED') {
    colour = 95
  } else if (isApple) {
    colour = 90
  } else {
    colour = 50
  }
  const brightness = curve(l.display_nits || 250, [[200, 20], [250, 35], [300, 50], [400, 72], [500, 88], [600, 100]])
  let battery = curve(l.battery_wh, [[35, 25], [45, 40], [55, 55], [70, 72], [80, 85], [99, 95]])
  // Efficient chips stretch every Wh further; power-hungry chips drain it.
  if (isApple) battery += 25
  else if (cpu.klass === 'efficient') battery += 8
  else if (cpu.klass === 'extreme') battery -= 15
  if (gpu.dedicated && gpu.base >= 60) battery -= 10
  const portability = curve(l.weight_kg, [[1.0, 100], [1.3, 92], [1.5, 82], [1.7, 70], [2.0, 50], [2.3, 32], [2.6, 18], [3.0, 8]])

  const sub: SubScores = {
    cpuSingle: clamp(cpu.single),
    cpuMulti: clamp(cpu.multi),
    // Diminishing returns: a mid-range RTX already plays most games well.
    gpu: clamp(100 * Math.pow(Math.max(0, gpu.power) / 100, 0.65)),
    ram: clamp(ram),
    storage: clamp(storage),
    refresh: clamp(refresh),
    colour: clamp(colour),
    brightness: clamp(brightness),
    battery: clamp(battery),
    portability: clamp(portability),
  }

  const w = (pairs: [number, number][]) => clamp(pairs.reduce((s, [v, k]) => s + v * k, 0))
  const fit: Record<Category, number> = {
    gaming: Math.min(gpu.dedicated ? 100 : 30, w([[sub.gpu, 0.55], [sub.cpuMulti, 0.15], [sub.refresh, 0.15], [sub.ram, 0.15]])),
    coding: w([[sub.cpuSingle, 0.3], [sub.cpuMulti, 0.2], [sub.ram, 0.25], [sub.battery, 0.1], [sub.portability, 0.1], [sub.storage, 0.05]]),
    engineering: w([[sub.cpuSingle, 0.3], [sub.ram, 0.25], [sub.gpu, 0.25], [sub.cpuMulti, 0.15], [sub.storage, 0.05]]),
    editing: w([[sub.cpuMulti, 0.3], [sub.gpu, 0.25], [sub.ram, 0.2], [sub.colour, 0.15], [sub.storage, 0.1]]),
    design: w([[sub.colour, 0.35], [sub.brightness, 0.1], [sub.cpuSingle, 0.15], [sub.gpu, 0.15], [sub.ram, 0.15], [sub.portability, 0.1]]),
    student: w([[sub.battery, 0.28], [sub.portability, 0.27], [sub.cpuSingle, 0.2], [sub.ram, 0.15], [sub.storage, 0.1]]),
    office: w([[sub.battery, 0.3], [sub.portability, 0.25], [sub.cpuSingle, 0.2], [sub.brightness, 0.15], [sub.ram, 0.1]]),
    ai: Math.min(gpu.dedicated || isApple ? 100 : 45, w([[sub.gpu, 0.4], [sub.ram, 0.3], [sub.cpuMulti, 0.2], [sub.storage, 0.1]])),
  }

  // Highest fit wins; if an editor-tagged use is within 4 points, prefer it.
  const TAG_TO_CAT: Record<string, Category> = {
    gaming: 'gaming', programming: 'coding', 'video-editing': 'editing', content: 'editing',
    design: 'design', business: 'office', general: 'student', students: 'student', 'ai-ml': 'ai',
  }
  const top = (Object.keys(fit) as Category[]).reduce((a, b) => (fit[b] > fit[a] ? b : a))
  const tagged = (l.best_for ?? []).map((t) => TAG_TO_CAT[t]).filter(Boolean) as Category[]
  const bestTagged = tagged.sort((a, b) => fit[b] - fit[a])[0]
  const bestCategory = bestTagged && fit[top] - fit[bestTagged] <= 4 ? bestTagged : top
  return { laptop: l, cpu, gpu, sub, fit, ramSoldered, bestCategory }
}

/* ------------------------------------------------------------------ */
/* Finder: quiz answers -> ranking                                     */
/* ------------------------------------------------------------------ */

export type UseAnswer = 'college' | 'coding' | 'gaming' | 'editing' | 'design' | 'office' | 'everyday' | 'family' | 'business'
export type Priority = 'battery' | 'light' | 'bigscreen' | 'compact' | 'premium' | 'value' | 'touch' | 'quiet'

export const PRIORITIES: { id: Priority; label: string; why: string }[] = [
  { id: 'battery', label: 'Long battery', why: 'lasts a full day away from a socket' },
  { id: 'light', label: 'Light to carry', why: 'easy to carry every day' },
  { id: 'bigscreen', label: 'Big screen', why: '15.6 inches or more, easier on the eyes' },
  { id: 'compact', label: 'Small & compact', why: '14 inches or less, fits any bag' },
  { id: 'premium', label: 'Premium look & feel', why: 'slim metal design and a great screen' },
  { id: 'value', label: 'Best value', why: 'the most laptop for every rupee' },
  { id: 'touch', label: 'Touchscreen / 2-in-1', why: 'flips into a tablet for notes and drawing' },
  { id: 'quiet', label: 'Quiet & cool', why: 'runs silent and cool on your lap' },
]

const PREMIUM_SERIES = /(xps|spectre|zenbook|yoga|macbook|swift go|thinkpad x1|envy|proart|aero|blade|zephyrus|prestige|omnibook|elitebook|slim 7|slim 5)/i
const TOUCH_SERIES = /(x360|flip|touch|2-in-1|yoga 9|yoga 7)/i
export type Branch = 'cse' | 'aiml' | 'ece' | 'mech' | 'civil' | 'arch' | 'commerce' | 'medical' | 'other'
export type CarryAnswer = 'daily' | 'sometimes' | 'desk'
export type OsAnswer = 'windows' | 'mac' | 'any'

export interface FinderInput {
  priorities?: Priority[]
  /** Limit to these brands (case-insensitive), used by brand landing pages */
  brands?: string[]
  use: UseAnswer
  branch?: Branch
  software: string[]
  budget: number
  stretch: boolean
  carry: CarryAnswer
  os: OsAnswer
}

export interface SoftwareRule {
  id: string
  label: string
  kind: 'app' | 'game'
  minRam?: number
  needsDedicated?: boolean
  minGpu?: number
  boost: Partial<Record<Category, number>>
  why: string
}

export const SOFTWARE: SoftwareRule[] = [
  { id: 'office', label: 'Excel / Word / Tally', kind: 'app', boost: { office: 1 }, why: 'Office apps and Tally run on any modern laptop; 16 GB keeps big Excel sheets and many tabs smooth.' },
  { id: 'calls', label: 'Zoom / Teams / Meet calls', kind: 'app', boost: { office: 0.6, student: 0.3 }, why: 'Video calls want a decent processor, 16 GB RAM and a battery that lasts through meetings.' },
  { id: 'kids', label: 'Kids online classes', kind: 'app', boost: { student: 0.8 }, why: 'Online classes need reliable battery, a clear screen and nothing fancy.' },
  { id: 'movies', label: 'Movies / YouTube', kind: 'app', boost: { design: 0.3, student: 0.3 }, why: 'Streaming looks best on a bright, colourful screen.' },
  { id: 'vscode', label: 'VS Code / coding', kind: 'app', boost: { coding: 1 }, why: 'Coding tools want a fast single core and 16 GB RAM for many tabs and emulators.' },
  { id: 'android', label: 'Android Studio', kind: 'app', minRam: 16, boost: { coding: 1.2 }, why: 'The Android emulator alone eats 4 to 6 GB of RAM, so 16 GB is the safe minimum.' },
  { id: 'matlab', label: 'MATLAB', kind: 'app', minRam: 16, boost: { engineering: 0.8, coding: 0.4 }, why: 'MATLAB simulations use many cores and a lot of RAM.' },
  { id: 'autocad', label: 'AutoCAD', kind: 'app', minRam: 16, boost: { engineering: 1.2 }, why: 'AutoCAD mostly uses ONE fast core, plus a decent graphics chip for 3D.' },
  { id: 'solidworks', label: 'SolidWorks / CATIA', kind: 'app', minRam: 16, needsDedicated: true, boost: { engineering: 1.5 }, why: 'Modelling runs on one fast core; big assemblies need 32 GB RAM; a dedicated GPU keeps 3D views smooth.' },
  { id: 'ansys', label: 'ANSYS / simulation', kind: 'app', minRam: 16, needsDedicated: true, boost: { engineering: 1.2, editing: 0.3 }, why: 'Simulations use every core you give them, plus lots of RAM.' },
  { id: 'premiere', label: 'Premiere / DaVinci', kind: 'app', minRam: 16, needsDedicated: true, boost: { editing: 1.5 }, why: 'Video exports use many cores and the graphics chip; timelines need 16 GB RAM or more.' },
  { id: 'photoshop', label: 'Photoshop / Figma', kind: 'app', boost: { design: 1.3 }, why: 'You need a colour accurate, bright screen so your edits look right everywhere.' },
  { id: 'blender', label: 'Blender / 3D', kind: 'app', minRam: 16, needsDedicated: true, boost: { editing: 0.8, ai: 0.3 }, why: '3D rendering is fastest on a strong NVIDIA graphics chip.' },
  { id: 'python-ml', label: 'Python / ML models', kind: 'app', minRam: 16, boost: { ai: 1.3, coding: 0.5 }, why: 'Training models runs on the graphics chip (NVIDIA CUDA) and needs lots of RAM.' },
  { id: 'valorant', label: 'Valorant / CS2', kind: 'game', minGpu: 15, boost: { gaming: 0.8 }, why: 'Light esports games run on most laptops, but high FPS needs a graphics chip and a 120 Hz+ screen.' },
  { id: 'gta', label: 'GTA V / Cyberpunk', kind: 'game', needsDedicated: true, minGpu: 45, boost: { gaming: 1.5 }, why: 'Big open world games need a dedicated RTX graphics chip with good power (TGP).' },
  { id: 'bgmi', label: 'BGMI / mobile on PC', kind: 'game', minRam: 16, boost: { gaming: 0.6 }, why: 'Emulators need 16 GB RAM and a decent processor.' },
]

function baseWeights(input: FinderInput): Record<Category, number> {
  const z: Record<Category, number> = { gaming: 0, coding: 0, engineering: 0, editing: 0, design: 0, student: 0, office: 0, ai: 0 }
  switch (input.use) {
    case 'gaming': z.gaming = 1; z.student = 0.1; break
    case 'coding': z.coding = 1; z.student = 0.3; break
    case 'editing': z.editing = 1; z.design = 0.2; break
    case 'design': z.design = 1; z.editing = 0.3; break
    case 'office': z.office = 1; break
    case 'everyday': z.student = 1; z.office = 0.3; break
    case 'family': z.student = 0.8; z.office = 0.6; z.design = 0.2; break
    case 'business': z.office = 1; z.coding = 0.2; z.student = 0.3; break
    case 'college':
      switch (input.branch) {
        case 'cse': z.coding = 1; z.student = 0.6; break
        case 'aiml': z.coding = 0.7; z.ai = 0.8; z.student = 0.3; break
        case 'ece': z.coding = 0.6; z.engineering = 0.5; z.student = 0.6; break
        case 'mech': case 'civil': z.engineering = 1; z.student = 0.4; break
        case 'arch': z.design = 0.8; z.engineering = 0.7; break
        case 'commerce': case 'medical': z.student = 1; z.office = 0.4; break
        default: z.student = 1; z.coding = 0.4
      }
  }
  for (const id of input.software) {
    const rule = SOFTWARE.find((s) => s.id === id)
    if (rule) for (const [k, v] of Object.entries(rule.boost)) z[k as Category] += v
  }
  if (input.carry === 'daily') z.student += 0.6
  return z
}

export interface Ranked extends Analysis {
  score: number
  matchPct: number
  reasons: string[]
  weakness: string
  skipIf: string
  failsRule?: string
}

const fmt = (n: number) => '₹' + n.toLocaleString('en-IN')

function hardRuleFailure(a: Analysis, input: FinderInput): string | undefined {
  const l = a.laptop
  if (input.brands?.length && !input.brands.some((b) => b.toLowerCase() === String(l.brand).toLowerCase())) return 'a different brand'
  if (input.os === 'windows' && l.os_support === 'macOS') return 'macOS only'
  if (input.os === 'mac' && l.os_support !== 'macOS') return 'not a Mac'
  for (const id of input.software) {
    const r = SOFTWARE.find((s) => s.id === id)
    if (!r) continue
    if (r.minRam && l.ram_gb < r.minRam) return `${r.label} needs ${r.minRam} GB RAM`
    if (r.needsDedicated && !a.gpu.dedicated && !(a.cpu.klass === 'apple' && r.kind === 'app')) return `${r.label} needs a dedicated graphics chip`
    if (r.minGpu && a.sub.gpu < r.minGpu) return `${r.label} needs more graphics power`
  }
  return undefined
}

export function priorityBonus(a: Analysis, ps: Priority[]): number {
  const l = a.laptop
  let b = 0
  for (const p of ps) {
    if (p === 'battery') b += (a.sub.battery - 60) * 0.25
    if (p === 'light') b += (a.sub.portability - 60) * 0.25
    if (p === 'bigscreen') b += l.display_size >= 15.5 ? 6 : -6
    if (p === 'compact') b += l.display_size <= 14.5 ? 6 : -6
    if (p === 'premium') b += (PREMIUM_SERIES.test(l.name) ? 6 : -3) + (a.sub.colour >= 85 ? 3 : 0) + (l.weight_kg <= 1.5 ? 2 : 0)
    if (p === 'touch') b += TOUCH_SERIES.test(l.name) ? 10 : -4
    if (p === 'quiet') b += a.gpu.dedicated && a.gpu.base >= 60 ? -6 : a.cpu.klass === 'efficient' || a.cpu.klass === 'apple' ? 5 : 0
  }
  return b
}

export interface RankStats {
  total: number
  overBudget: number
  removed: { reason: string; count: number }[]
}

export function rankForUser(laptops: Laptop[], input: FinderInput): {
  best: Ranked | null
  cheaper: Ranked | null
  stretch: Ranked | null
  all: Ranked[]
  stats: RankStats
} {
  const weights = baseWeights(input)
  const total = Object.values(weights).reduce((s, v) => s + v, 0) || 1
  const cap = input.budget * (input.stretch ? 1.1 : 1)

  const ranked: Ranked[] = laptops.map((l) => {
    const a = analyse(l)
    let fitScore = 0
    for (const [k, v] of Object.entries(weights)) fitScore += a.fit[k as Category] * v
    fitScore /= total
    // Carrying daily: heavy laptops get a direct penalty on top of the weight.
    if (input.carry === 'daily' && l.weight_kg > 2.0) fitScore -= (l.weight_kg - 2.0) * 25
    fitScore += priorityBonus(a, input.priorities ?? [])
    const failsRule = hardRuleFailure(a, input)
    // Value: small bonus for leaving money in the pocket.
    const valueWeight = input.priorities?.includes('value') ? 22 : 8
    const value = l.price_inr <= cap ? ((cap - l.price_inr) / cap) * valueWeight : 0
    const score = Math.round(fitScore + value)
    return { ...a, score, matchPct: clamp(fitScore), failsRule, ...explainFor(a, input, weights) }
  })

  const eligible = ranked.filter((r) => !r.failsRule && r.laptop.price_inr <= cap).sort((a, b) => b.score - a.score)
  const best = eligible[0] ?? null

  let cheaper: Ranked | null = null
  if (best) {
    cheaper =
      eligible
        .filter((r) => r.laptop.id !== best.laptop.id && r.laptop.price_inr <= best.laptop.price_inr * 0.88 && r.matchPct >= best.matchPct - 18)
        .sort((a, b) => b.score - a.score)[0] ?? null
  }

  const stretch =
    ranked
      .filter((r) => !r.failsRule && r.laptop.price_inr > cap && r.laptop.price_inr <= input.budget * 1.3 && (!best || r.matchPct >= best.matchPct + 6))
      .sort((a, b) => b.matchPct - a.matchPct)[0] ?? null

  const reasons = new Map<string, number>()
  for (const r of ranked) if (r.failsRule && r.laptop.price_inr <= cap) reasons.set(r.failsRule, (reasons.get(r.failsRule) ?? 0) + 1)
  const stats: RankStats = {
    total: ranked.length,
    overBudget: ranked.filter((r) => r.laptop.price_inr > cap).length,
    removed: Array.from(reasons, ([reason, count]) => ({ reason, count })).sort((x, y) => y.count - x.count),
  }
  return { best, cheaper, stretch, all: eligible, stats }
}

/* ------------------------------------------------------------------ */
/* Plain-language reasons                                              */
/* ------------------------------------------------------------------ */

function explainFor(a: Analysis, input: FinderInput, weights: Record<Category, number>) {
  const l = a.laptop
  const top = (Object.keys(weights) as Category[]).sort((x, y) => weights[y] - weights[x])[0]
  const reasons: { score: number; text: string }[] = []
  const add = (score: number, text: string) => reasons.push({ score, text })
  const daily = input.carry === 'daily' ? 1 : input.carry === 'sometimes' ? 0.4 : 0
  // How much each spec matters for THIS person (from their answers)
  const rel = {
    single: weights.coding + weights.engineering + 0.5 * (weights.student + weights.office),
    multi: weights.editing + weights.ai + 0.6 * weights.engineering + 0.3 * weights.gaming,
    gpu: weights.gaming + weights.editing + weights.engineering + weights.ai,
    ram: weights.coding + weights.editing + weights.engineering + weights.ai + 0.3,
    refresh: weights.gaming,
    colour: weights.design + weights.editing,
    battery: weights.student + weights.office + daily,
    weight: weights.student + weights.office + daily,
  }
  const cores = a.cpu.pCores ? `${a.cpu.cores} cores (${a.cpu.pCores} performance cores)` : `${a.cpu.cores} cores`
  if (a.sub.cpuSingle >= 70) {
    const forWhat = weights.engineering >= weights.coding ? 'AutoCAD and SolidWorks modelling' : weights.coding > 0.3 ? 'coding tools and compiling' : 'everyday apps and multitasking'
    add(a.sub.cpuSingle * rel.single, `Fast processor: ${a.cpu.label} has strong single-core speed, which ${forWhat} depend on most.`)
  }
  if (a.sub.cpuMulti >= 62) add(a.sub.cpuMulti * rel.multi, `${cores}, so video exports, rendering, compiling and simulations finish faster.`)
  if (a.gpu.dedicated) {
    const tgp = l.gpu_tgp_watts > 0 ? ` running at ${l.gpu_tgp_watts}W` : ''
    const forWhat = weights.engineering >= weights.gaming && weights.engineering > 0.3 ? 'It keeps 3D models in CAD smooth.' : weights.ai > 0.5 ? 'NVIDIA CUDA runs AI and ML training.' : weights.editing > 0.5 ? 'It speeds up video exports and effects.' : ''
    add((a.sub.gpu + 40) * rel.gpu, `Real graphics card: ${a.gpu.label}${tgp}. ${tgpLine(l, a.gpu)} ${forWhat}`.trim())
  }
  if (l.ram_gb >= 16) add(a.sub.ram * rel.ram, `${l.ram_gb} GB RAM handles 30+ browser tabs, heavy apps and multitasking without slowing down.${a.ramSoldered ? '' : ' You can add more RAM later.'}`)
  if (!a.ramSoldered && l.ram_gb < 16) add(45 * rel.ram, `RAM can be upgraded later, so you can start at ${l.ram_gb} GB and add more for about ₹3,000 to ₹5,000.`)
  if (l.display_hz >= 120) add(a.sub.refresh * rel.refresh, `${l.display_hz} Hz screen: games and scrolling look visibly smoother than a normal 60 Hz screen.`)
  if (a.sub.colour >= 80) add(a.sub.colour * rel.colour, `Colour accurate ${l.display_type} screen, so photos and videos look right everywhere.`)
  if (a.sub.battery >= 68) add(a.sub.battery * rel.battery, `Long battery (${l.battery_wh} Wh${a.cpu.klass === 'apple' || a.cpu.klass === 'efficient' ? ' with an efficient chip' : ''}) lasts through a full day of classes or work.`)
  if (a.sub.portability >= 72) add(a.sub.portability * rel.weight, `Only ${l.weight_kg} kg, easy to carry in a bag every day.`)

  for (const p of input.priorities ?? []) {
    if (p === 'touch' && TOUCH_SERIES.test(l.name)) add(95, 'Touchscreen that flips into a tablet, handy for notes, drawing and watching videos.')
    if (p === 'premium' && PREMIUM_SERIES.test(l.name)) add(90, `Premium design: ${l.name.split(' ').slice(0, 3).join(' ')} is one of the slimmer, better built lines.`)
    if (p === 'bigscreen' && l.display_size >= 15.5) add(85, `Big ${l.display_size}-inch screen, comfortable for long hours.`)
    if (p === 'compact' && l.display_size <= 14.5) add(85, `Compact ${l.display_size}-inch size fits small bags easily.`)
    if (p === 'quiet' && (a.cpu.klass === 'efficient' || a.cpu.klass === 'apple')) add(85, 'Efficient chip, so it stays cool and quiet for daily work.')
  }
  const picked = reasons.sort((x, y) => y.score - x.score).slice(0, 3).map((r) => r.text)
  if (picked.length === 0) picked.push(`Balanced laptop for its price at ${fmt(l.price_inr)}.`)

  // Weakness = the lowest sub-score that matters for this user.
  const relevant: { key: keyof SubScores; text: string }[] = [
    { key: 'portability', text: `Heavy at ${l.weight_kg} kg: tiring to carry around every day.` },
    { key: 'battery', text: `Battery is short (${l.battery_wh} Wh${a.gpu.dedicated ? ' plus a power hungry graphics card' : ''}): keep the charger with you.` },
    { key: 'ram', text: `Only ${l.ram_gb} GB RAM${a.ramSoldered ? ' and it cannot be upgraded' : ''}: heavy multitasking will slow it down.` },
    { key: 'gpu', text: `No dedicated graphics card: not for heavy games, 3D or big video projects.` },
    { key: 'colour', text: `Screen colours are average: not ideal for photo or video editing.` },
    { key: 'refresh', text: `Normal 60 Hz screen: fine for work, not for fast games.` },
    { key: 'brightness', text: `Screen is dim (${l.display_nits} nits): hard to see near windows or outdoors.` },
  ]
  const relevantKeys: Record<Category, (keyof SubScores)[]> = {
    gaming: ['gpu', 'refresh', 'battery'],
    coding: ['ram', 'battery', 'portability'],
    engineering: ['gpu', 'ram', 'portability'],
    editing: ['gpu', 'colour', 'ram'],
    design: ['colour', 'brightness', 'ram'],
    student: ['portability', 'battery', 'ram'],
    office: ['battery', 'portability', 'brightness'],
    ai: ['gpu', 'ram'],
  }
  const keys = new Set<keyof SubScores>([...relevantKeys[top], ...(input.carry === 'daily' ? (['portability', 'battery'] as const) : [])])
  if (input.carry === 'desk') { keys.delete('portability'); keys.delete('battery') }
  // Never call an ASSUMED (unlisted) spec a weakness.
  const assumedKey: Partial<Record<keyof SubScores, string>> = { brightness: 'display_nits', refresh: 'display_hz', battery: 'battery_wh' }
  const isAssumed = (k: keyof SubScores) => !!assumedKey[k] && (l.assumed ?? []).includes(assumedKey[k]!)
  for (let i = relevant.length - 1; i >= 0; i--) if (isAssumed(relevant[i].key)) relevant.splice(i, 1)
  // Only call something a weakness when it is genuinely below par.
  const bar: Partial<Record<keyof SubScores, number>> = { portability: 55, battery: 55, ram: 60, gpu: 30, colour: 55, refresh: 50, brightness: 45 }
  const weakest =
    relevant.filter((r) => keys.has(r.key) && a.sub[r.key] < (bar[r.key] ?? 50)).sort((x, y) => a.sub[x.key] - a.sub[y.key])[0] ??
    // general weaknesses everyone feels; skip carry-related ones for desk users
    relevant
      .filter((r) => (['ram', 'brightness'] as (keyof SubScores)[]).concat(input.carry === 'desk' ? [] : ['battery', 'portability']).includes(r.key) && a.sub[r.key] < (bar[r.key] ?? 50))
      .sort((x, y) => a.sub[x.key] - a.sub[y.key])[0]
  const weakness = weakest
    ? weakest.text
    : a.ramSoldered
      ? `RAM is soldered, so ${l.ram_gb} GB is all it will ever have. Fine for your use today.`
      : 'No big weakness for your use.'

  let skipIf = 'you need a light laptop with all-day battery.'
  if (a.sub.portability >= 70 && a.sub.gpu < 30) skipIf = 'you want to play heavy games or edit 4K video.'
  else if (a.sub.portability < 45) skipIf = 'you need to carry it around every day.'
  else if (a.sub.ram <= 40) skipIf = 'you keep many apps and tabs open at once.'

  return { reasons: picked, weakness, skipIf }
}

export function tgpLine(l: Pick<Laptop, 'gpu_tgp_watts'>, gpu: GpuInfo): string {
  if (!gpu.dedicated || !gpu.maxTgp || l.gpu_tgp_watts <= 0) return ''
  const pct = Math.round((l.gpu_tgp_watts / gpu.maxTgp) * 100)
  if (pct >= 85) return `That is close to full power for this chip, so you get nearly all its performance.`
  if (pct >= 60) return `That is mid power: good, but the same chip in a ${gpu.maxTgp}W laptop is noticeably faster.`
  return `That is a low power version: expect clearly less performance than the same chip in thicker laptops.`
}

/* ------------------------------------------------------------------ */
/* Price band comparison (for "vs similar laptops")                    */
/* ------------------------------------------------------------------ */

export function priceBand(all: Laptop[], price: number): Laptop[] {
  const band = all.filter((x) => x.price_inr >= price * 0.75 && x.price_inr <= price * 1.25)
  return band.length >= 4 ? band : all
}

export type Rating = 'Great' | 'Good' | 'Okay' | 'Weak'

/** Rank a sub-score against laptops in the same price band. */
export function rateAgainst(value: number, peers: number[]): { rating: Rating; percentile: number } {
  if (peers.length === 0) return { rating: 'Okay', percentile: 50 }
  const below = peers.filter((p) => p < value).length
  const equal = peers.filter((p) => p === value).length
  const percentile = Math.round(((below + equal / 2) / peers.length) * 100)
  const rating: Rating = percentile >= 75 ? 'Great' : percentile >= 50 ? 'Good' : percentile >= 25 ? 'Okay' : 'Weak'
  return { rating, percentile }
}

export function formatINR(n: number): string {
  return fmt(n)
}

/** Uses a 2025-26 generation chip (shown as "Latest" on the site). */
export function isLatestGen(l: Pick<Laptop, 'cpu_model' | 'gpu_model'>): boolean {
  const cpu = String(l.cpu_model)
  const gpu = String(l.gpu_model)
  return (
    /RTX 50\d0/i.test(gpu) ||
    /Ultra [579] 2\d\d|Core [357] [23]\d\d[A-Z]?\b|Ryzen AI|Ryzen [579] 2\d0\b|\bM[56]\b|Snapdragon X/i.test(cpu)
  )
}
