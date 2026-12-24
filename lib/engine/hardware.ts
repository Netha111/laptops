/**
 * Hardware reference tables used by the Laptick scoring engine.
 *
 * Scores are RELATIVE (0 to 100) and approximate, built from public benchmark
 * summaries (single-thread and multi-thread CPU results, laptop GPU gaming
 * results). They exist to rank laptops against each other, not to quote
 * benchmark numbers. Edit a row here and every page updates.
 *
 * VERIFY: core counts and scores should be checked against manufacturer
 * spec sheets when a new CPU is added.
 */

export interface CpuInfo {
  /** Display name for explanations */
  label: string
  /** Total cores */
  cores: number
  /** Performance cores (null when the CPU has only one core type) */
  pCores: number | null
  threads: number
  /** Relative single-core speed 0-100 (apps, coding, CAD modelling, snappiness) */
  single: number
  /** Relative multi-core power 0-100 (rendering, compiling, exports, simulations) */
  multi: number
  /** Power class shown to users */
  klass: 'efficient' | 'balanced' | 'performance' | 'extreme' | 'apple'
}

interface CpuRule extends CpuInfo {
  match: RegExp
}

// Order matters: first match wins, most specific first.
const CPU_RULES: CpuRule[] = [
  { match: /Athlon Silver/i, label: 'AMD Athlon Silver', cores: 2, pCores: null, threads: 2, single: 40, multi: 12, klass: 'efficient' },
  { match: /Ryzen 3 7335U/i, label: 'AMD Ryzen 3 7335U', cores: 4, pCores: null, threads: 8, single: 56, multi: 32, klass: 'efficient' },
  { match: /Ryzen 7 7730U/i, label: 'AMD Ryzen 7 7730U', cores: 8, pCores: null, threads: 16, single: 62, multi: 58, klass: 'efficient' },
  { match: /Ryzen 7 5825U/i, label: 'AMD Ryzen 7 5825U', cores: 8, pCores: null, threads: 16, single: 60, multi: 56, klass: 'efficient' },
  { match: /Ryzen 5 150\b/i, label: 'AMD Ryzen 5 150', cores: 6, pCores: null, threads: 12, single: 72, multi: 56, klass: 'balanced' },
  { match: /i5-12450H/i, label: 'Intel Core i5-12450H', cores: 8, pCores: 4, threads: 12, single: 70, multi: 52, klass: 'balanced' },
  { match: /i5-1334U/i, label: 'Intel Core i5-1334U', cores: 10, pCores: 2, threads: 12, single: 68, multi: 42, klass: 'efficient' },
  { match: /M6/i, label: 'Apple M6', cores: 12, pCores: 6, threads: 12, single: 100, multi: 88, klass: 'apple' },
  { match: /Ultra 9 285H/i, label: 'Intel Core Ultra 9 285H', cores: 16, pCores: 6, threads: 16, single: 90, multi: 84, klass: 'performance' },
  { match: /Ultra 5 22[0-9]V/i, label: 'Intel Core Ultra 5 (Series 2, V)', cores: 8, pCores: 4, threads: 8, single: 80, multi: 52, klass: 'efficient' },
  { match: /Ultra 5 225U/i, label: 'Intel Core Ultra 5 225U', cores: 12, pCores: 2, threads: 14, single: 76, multi: 50, klass: 'efficient' },
  { match: /i5-14450HX/i, label: 'Intel Core i5-14450HX', cores: 10, pCores: 6, threads: 16, single: 80, multi: 70, klass: 'performance' },
  { match: /Ryzen 7 7735HS/i, label: 'AMD Ryzen 7 7735HS', cores: 8, pCores: null, threads: 16, single: 76, multi: 68, klass: 'performance' },
  { match: /Ryzen 7 7435HS/i, label: 'AMD Ryzen 7 7435HS', cores: 8, pCores: null, threads: 16, single: 74, multi: 66, klass: 'performance' },
  { match: /Snapdragon X X1-26|Snapdragon X\b(?! (Plus|Elite))/i, label: 'Qualcomm Snapdragon X', cores: 8, pCores: null, threads: 8, single: 72, multi: 50, klass: 'efficient' },
  { match: /i3-1305U/i, label: 'Intel Core i3-1305U', cores: 5, pCores: 1, threads: 6, single: 60, multi: 26, klass: 'efficient' },
  { match: /Core 3 100U/i, label: 'Intel Core 3 100U', cores: 6, pCores: 2, threads: 8, single: 60, multi: 28, klass: 'efficient' },
  { match: /Ryzen 3 7330U/i, label: 'AMD Ryzen 3 7330U', cores: 4, pCores: null, threads: 8, single: 52, multi: 26, klass: 'efficient' },
  { match: /Ryzen 3 30\b/i, label: 'AMD Ryzen 3 30 (7320U)', cores: 4, pCores: null, threads: 8, single: 50, multi: 24, klass: 'efficient' },
  { match: /Ryzen 5 7520U/i, label: 'AMD Ryzen 5 7520U', cores: 4, pCores: null, threads: 8, single: 55, multi: 30, klass: 'efficient' },
  { match: /Ryzen 5 5500U/i, label: 'AMD Ryzen 5 5500U', cores: 6, pCores: null, threads: 12, single: 52, multi: 40, klass: 'efficient' },
  { match: /Snapdragon X Plus|X1P-4/i, label: 'Qualcomm Snapdragon X Plus', cores: 8, pCores: null, threads: 8, single: 78, multi: 58, klass: 'efficient' },
  { match: /Snapdragon X Elite|X1E-/i, label: 'Qualcomm Snapdragon X Elite', cores: 12, pCores: null, threads: 12, single: 84, multi: 72, klass: 'efficient' },
  { match: /i5-1235U/i, label: 'Intel Core i5-1235U', cores: 10, pCores: 2, threads: 12, single: 64, multi: 40, klass: 'efficient' },
  { match: /i3-1315U/i, label: 'Intel Core i3-1315U', cores: 6, pCores: 2, threads: 8, single: 62, multi: 30, klass: 'efficient' },
  { match: /i7-1360P|i7-1355U/i, label: 'Intel Core i7 P/U (13th gen)', cores: 12, pCores: 4, threads: 16, single: 78, multi: 54, klass: 'efficient' },
  { match: /i9-14900HX/i, label: 'Intel Core i9-14900HX', cores: 24, pCores: 8, threads: 32, single: 94, multi: 97, klass: 'extreme' },
  { match: /i9-13905H/i, label: 'Intel Core i9-13905H', cores: 14, pCores: 6, threads: 20, single: 86, multi: 76, klass: 'performance' },
  { match: /Ultra 7 255H/i, label: 'Intel Core Ultra 7 255H', cores: 16, pCores: 6, threads: 16, single: 86, multi: 78, klass: 'performance' },
  { match: /Ultra 5 225H/i, label: 'Intel Core Ultra 5 225H', cores: 14, pCores: 4, threads: 14, single: 80, multi: 66, klass: 'balanced' },
  { match: /Ultra [579] 2[0-9]{2}HX/i, label: 'Intel Core Ultra HX (Series 2)', cores: 20, pCores: 8, threads: 20, single: 92, multi: 94, klass: 'extreme' },
  { match: /Ryzen 7 8845HS|Ryzen 9 8945HS|Ryzen 7 8840HS/i, label: 'AMD Ryzen 8000 HS', cores: 8, pCores: null, threads: 16, single: 84, multi: 76, klass: 'performance' },
  { match: /Ryzen AI 9/i, label: 'AMD Ryzen AI 9', cores: 12, pCores: 4, threads: 24, single: 88, multi: 84, klass: 'performance' },
  { match: /Ryzen 7 250|Ryzen 7 260/i, label: 'AMD Ryzen 7 250/260', cores: 8, pCores: null, threads: 16, single: 82, multi: 74, klass: 'performance' },
  { match: /Ryzen 5 220|Ryzen 5 7535H|Ryzen 5 7235H/i, label: 'AMD Ryzen 5 H-series', cores: 6, pCores: null, threads: 12, single: 72, multi: 56, klass: 'balanced' },
  { match: /Core 5 320|Core 5 120U|Core 5 210H/i, label: 'Intel Core 5 (new series)', cores: 8, pCores: 4, threads: 12, single: 74, multi: 50, klass: 'efficient' },
  { match: /Core 7 150U/i, label: 'Intel Core 7 150U', cores: 10, pCores: 2, threads: 12, single: 74, multi: 46, klass: 'efficient' },
  { match: /i3-1215U/i, label: 'Intel Core i3-1215U', cores: 6, pCores: 2, threads: 8, single: 58, multi: 28, klass: 'efficient' },
  { match: /Ryzen 3 7320U/i, label: 'AMD Ryzen 3 7320U', cores: 4, pCores: null, threads: 8, single: 50, multi: 24, klass: 'efficient' },
  { match: /Ryzen 5 5625U/i, label: 'AMD Ryzen 5 5625U', cores: 6, pCores: null, threads: 12, single: 57, multi: 42, klass: 'efficient' },
  { match: /Ryzen 5 7530U/i, label: 'AMD Ryzen 5 7530U', cores: 6, pCores: null, threads: 12, single: 59, multi: 44, klass: 'efficient' },
  { match: /i5-1335U/i, label: 'Intel Core i5-1335U', cores: 10, pCores: 2, threads: 12, single: 70, multi: 42, klass: 'efficient' },
  { match: /i5-13420H/i, label: 'Intel Core i5-13420H', cores: 8, pCores: 4, threads: 12, single: 72, multi: 54, klass: 'balanced' },
  { match: /i7-13620H|Core 7 240H/i, label: 'Intel Core i7-13620H class', cores: 10, pCores: 6, threads: 16, single: 80, multi: 65, klass: 'performance' },
  { match: /i7-12650HX/i, label: 'Intel Core i7-12650HX', cores: 14, pCores: 6, threads: 20, single: 76, multi: 66, klass: 'performance' },
  { match: /i7-12700H/i, label: 'Intel Core i7-12700H', cores: 14, pCores: 6, threads: 20, single: 76, multi: 68, klass: 'performance' },
  { match: /i7-13650HX/i, label: 'Intel Core i7-13650HX', cores: 14, pCores: 6, threads: 20, single: 82, multi: 80, klass: 'performance' },
  { match: /i7-13700H/i, label: 'Intel Core i7-13700H', cores: 14, pCores: 6, threads: 20, single: 82, multi: 72, klass: 'performance' },
  { match: /i9-13980HX/i, label: 'Intel Core i9-13980HX', cores: 24, pCores: 8, threads: 32, single: 92, multi: 97, klass: 'extreme' },
  { match: /i9-13900HX/i, label: 'Intel Core i9-13900HX', cores: 24, pCores: 8, threads: 32, single: 90, multi: 95, klass: 'extreme' },
  { match: /i9-13900H\b/i, label: 'Intel Core i9-13900H', cores: 14, pCores: 6, threads: 20, single: 86, multi: 76, klass: 'performance' },
  { match: /Ultra 9 275HX/i, label: 'Intel Core Ultra 9 275HX', cores: 24, pCores: 8, threads: 24, single: 95, multi: 100, klass: 'extreme' },
  { match: /Ultra 9 38\dH/i, label: 'Intel Core Ultra 9 (Series 3)', cores: 16, pCores: 4, threads: 16, single: 92, multi: 84, klass: 'performance' },
  { match: /Ultra 9 185H/i, label: 'Intel Core Ultra 9 185H', cores: 16, pCores: 6, threads: 22, single: 80, multi: 76, klass: 'performance' },
  { match: /Ultra 7[- ]155H/i, label: 'Intel Core Ultra 7 155H', cores: 16, pCores: 6, threads: 22, single: 76, multi: 70, klass: 'performance' },
  { match: /Ultra 5 125H/i, label: 'Intel Core Ultra 5 125H', cores: 14, pCores: 4, threads: 18, single: 72, multi: 62, klass: 'balanced' },
  { match: /Ultra 7[- ]1[56]5U/i, label: 'Intel Core Ultra 7 U-series', cores: 12, pCores: 2, threads: 14, single: 74, multi: 48, klass: 'efficient' },
  { match: /Ultra 5[- ]135U/i, label: 'Intel Core Ultra 5 135U', cores: 12, pCores: 2, threads: 14, single: 70, multi: 45, klass: 'efficient' },
  { match: /Ultra 7 \(Series 2\)|Ultra 7 2[0-9]{2}V/i, label: 'Intel Core Ultra 7 (Series 2)', cores: 8, pCores: 4, threads: 8, single: 82, multi: 56, klass: 'efficient' },
  { match: /Ryzen 9 8945HX3D|Ryzen 9 8945HX/i, label: 'AMD Ryzen 9 8945HX', cores: 16, pCores: null, threads: 32, single: 92, multi: 100, klass: 'extreme' },
  { match: /Ryzen 9 8940HX/i, label: 'AMD Ryzen 9 8940HX', cores: 16, pCores: null, threads: 32, single: 90, multi: 98, klass: 'extreme' },
  { match: /Ryzen 7 7840H/i, label: 'AMD Ryzen 7 7840HS', cores: 8, pCores: null, threads: 16, single: 82, multi: 75, klass: 'performance' },
  { match: /Ryzen 7 7445HS/i, label: 'AMD Ryzen 7 7445HS', cores: 6, pCores: null, threads: 12, single: 72, multi: 56, klass: 'balanced' },
  { match: /Ryzen AI 3[57]0/i, label: 'AMD Ryzen AI 350', cores: 8, pCores: 4, threads: 16, single: 84, multi: 72, klass: 'balanced' },
  { match: /M3 Pro/i, label: 'Apple M3 Pro', cores: 12, pCores: 6, threads: 12, single: 92, multi: 82, klass: 'apple' },
  { match: /M5/i, label: 'Apple M5', cores: 10, pCores: 4, threads: 10, single: 100, multi: 80, klass: 'apple' },
  { match: /M4/i, label: 'Apple M4', cores: 10, pCores: 4, threads: 10, single: 98, multi: 72, klass: 'apple' },
  { match: /\bM3\b/i, label: 'Apple M3', cores: 8, pCores: 4, threads: 8, single: 90, multi: 62, klass: 'apple' },
  // Generic fallbacks when the database row is vague
  { match: /Ultra 7/i, label: 'Intel Core Ultra 7', cores: 14, pCores: 4, threads: 18, single: 76, multi: 60, klass: 'balanced' },
  { match: /Ultra/i, label: 'Intel Core Ultra', cores: 12, pCores: 4, threads: 16, single: 74, multi: 55, klass: 'balanced' },
  { match: /i7/i, label: 'Intel Core i7', cores: 10, pCores: 6, threads: 16, single: 75, multi: 60, klass: 'performance' },
  { match: /i5/i, label: 'Intel Core i5', cores: 8, pCores: 4, threads: 12, single: 68, multi: 48, klass: 'balanced' },
]

export function getCpu(model: string, brand?: string): CpuInfo {
  const text = `${brand ?? ''} ${model}`
  const rule = CPU_RULES.find((r) => r.match.test(text))
  if (rule) {
    const { match: _m, ...info } = rule
    return info
  }
  return { label: `${brand ?? ''} ${model}`.trim(), cores: 8, pCores: null, threads: 12, single: 65, multi: 45, klass: 'balanced' }
}

export interface GpuInfo {
  label: string
  dedicated: boolean
  /** Relative gaming/3D power at the laptop's actual TGP, 0-100 */
  power: number
  /** Full-power reference score before TGP adjustment */
  base: number
  /** Watts this GPU is designed to reach at most (for TGP explanation) */
  maxTgp: number | null
  vramGb: number | null
}

interface GpuRule {
  match: RegExp
  label: string
  base: number
  maxTgp: number | null
  vramGb: number | null
  dedicated: boolean
}

const GPU_RULES: GpuRule[] = [
  { match: /5090/i, label: 'NVIDIA RTX 5090', base: 100, maxTgp: 175, vramGb: 24, dedicated: true },
  { match: /4090/i, label: 'NVIDIA RTX 4090', base: 96, maxTgp: 175, vramGb: 16, dedicated: true },
  { match: /5080/i, label: 'NVIDIA RTX 5080', base: 95, maxTgp: 175, vramGb: 16, dedicated: true },
  { match: /5070 ?Ti/i, label: 'NVIDIA RTX 5070 Ti', base: 90, maxTgp: 140, vramGb: 12, dedicated: true },
  { match: /5070(?! ?Ti)/i, label: 'NVIDIA RTX 5070', base: 80, maxTgp: 115, vramGb: 8, dedicated: true },
  { match: /4080/i, label: 'NVIDIA RTX 4080', base: 88, maxTgp: 175, vramGb: 12, dedicated: true },
  { match: /4070/i, label: 'NVIDIA RTX 4070', base: 68, maxTgp: 140, vramGb: 8, dedicated: true },
  { match: /5060/i, label: 'NVIDIA RTX 5060', base: 68, maxTgp: 115, vramGb: 8, dedicated: true },
  { match: /4060/i, label: 'NVIDIA RTX 4060', base: 60, maxTgp: 115, vramGb: 8, dedicated: true },
  { match: /5050/i, label: 'NVIDIA RTX 5050', base: 54, maxTgp: 115, vramGb: 8, dedicated: true },
  { match: /4050/i, label: 'NVIDIA RTX 4050', base: 50, maxTgp: 115, vramGb: 6, dedicated: true },
  { match: /3050/i, label: 'NVIDIA RTX 3050', base: 34, maxTgp: 95, vramGb: 4, dedicated: true },
  { match: /2050/i, label: 'NVIDIA RTX 2050', base: 24, maxTgp: 45, vramGb: 4, dedicated: true },
  { match: /M3 Pro|18-core/i, label: 'Apple M3 Pro GPU', base: 42, maxTgp: null, vramGb: null, dedicated: false },
  { match: /M6/i, label: 'Apple M6 GPU', base: 38, maxTgp: null, vramGb: null, dedicated: false },
  { match: /M5/i, label: 'Apple M5 GPU', base: 32, maxTgp: null, vramGb: null, dedicated: false },
  { match: /M4/i, label: 'Apple M4 GPU', base: 26, maxTgp: null, vramGb: null, dedicated: false },
  { match: /Apple|M3/i, label: 'Apple M3 GPU', base: 22, maxTgp: null, vramGb: null, dedicated: false },
  { match: /Arc/i, label: 'Intel Arc graphics', base: 18, maxTgp: null, vramGb: null, dedicated: false },
]

export function getGpu(l: { gpu_model: string; gpu_type: string; gpu_tgp_watts: number; cpu_model: string }): GpuInfo {
  const rule = GPU_RULES.find((r) => r.match.test(l.gpu_model))
  if (rule) {
    let power = rule.base
    if (rule.dedicated && rule.maxTgp && l.gpu_tgp_watts > 0) {
      // Low-power variants lose a lot; gains flatten near the top.
      const ratio = Math.min(1, l.gpu_tgp_watts / rule.maxTgp)
      power = Math.round(rule.base * (0.55 + 0.45 * ratio))
    }
    return { label: rule.label, dedicated: rule.dedicated, power, base: rule.base, maxTgp: rule.maxTgp, vramGb: rule.vramGb }
  }
  // Integrated graphics: estimate from the CPU generation
  const cpu = l.cpu_model
  let base = 9
  let label = 'Integrated graphics'
  if (/Snapdragon|Adreno/i.test(cpu + l.gpu_model)) { base = 14; label = 'Qualcomm Adreno (integrated)' }
  else if (/680M/i.test(l.gpu_model)) { base = 15; label = 'AMD Radeon 680M (integrated)' }
  else if (/860M|880M|890M/i.test(l.gpu_model)) { base = 20; label = 'AMD Radeon 800M (integrated)' }
  else if (/7840|8845|8945|780M/i.test(cpu + l.gpu_model)) { base = 18; label = 'AMD Radeon 780M (integrated)' }
  else if (/Ryzen AI/i.test(cpu)) { base = 22; label = 'AMD Radeon 880M/890M (integrated)' }
  else if (/Ultra/i.test(cpu)) { base = 15; label = 'Intel Arc (integrated)' }
  else if (/i3|UHD/i.test(cpu + l.gpu_model)) { base = 5; label = 'Intel UHD (integrated)' }
  else if (/Iris/i.test(l.gpu_model)) { base = 10; label = 'Intel Iris Xe (integrated)' }
  else if (/Radeon/i.test(l.gpu_model)) { base = 9; label = 'AMD Radeon (integrated)' }
  return { label, dedicated: false, power: base, base, maxTgp: null, vramGb: null }
}
