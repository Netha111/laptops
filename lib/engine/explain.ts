/**
 * Spec explainer: spec -> plain meaning -> who needs it -> how it compares
 * with laptops at a similar price. Pure functions, no AI.
 */
import type { Laptop } from '@/types/laptop'
import { analyse, priceBand, rateAgainst, tgpLine, type Analysis, type Rating, type SubScores } from './score'

export interface SpecRow {
  key: keyof SubScores | 'cpu'
  group: 'Performance' | 'Screen' | 'Everyday'
  label: string
  value: string
  /** What the spec actually is, in plain words */
  meaning: string
  /** What this particular laptop's number means for the buyer */
  verdict: string
  /** Who should care about this spec */
  whoNeeds: string
  score: number
  rating: Rating
  percentile: number
}

export function explainSpecs(l: Laptop, all: Laptop[]): { analysis: Analysis; rows: SpecRow[]; peersCount: number } {
  const a = analyse(l)
  const peers = priceBand(all, l.price_inr).filter((p) => p.id !== l.id).map(analyse)
  const r = (key: keyof SubScores) => rateAgainst(a.sub[key], peers.map((p) => p.sub[key]))

  const cpuScore = Math.round(a.sub.cpuSingle * 0.5 + a.sub.cpuMulti * 0.5)
  const cpuRate = rateAgainst(cpuScore, peers.map((p) => Math.round(p.sub.cpuSingle * 0.5 + p.sub.cpuMulti * 0.5)))
  const series = l.cpu_series
  const seriesLine =
    series === 'U'
      ? 'It is a U-series chip: built for battery life and cool running, not heavy work.'
      : series === 'H' || series === 'HX'
        ? `It is an ${series}-series chip: built for performance, so it handles heavy work but uses more battery.`
        : 'It is an efficient Apple chip: fast and cool with very long battery.'
  const coreSplit = a.cpu.pCores
    ? `${a.cpu.cores} cores: ${a.cpu.pCores} performance cores for heavy tasks and ${a.cpu.cores - a.cpu.pCores} efficiency cores for background work, ${a.cpu.threads} threads.`
    : `${a.cpu.cores} cores, ${a.cpu.threads} threads.`

  const assumed = (f: string) => (l.assumed ?? []).includes(f)
  const rows: SpecRow[] = [
    {
      key: 'cpu',
      group: 'Performance',
      label: 'Processor',
      value: a.cpu.label,
      meaning: 'The brain of the laptop. More performance cores finish big jobs faster; a fast single core makes apps, coding and AutoCAD feel snappy.',
      verdict: `${coreSplit} ${seriesLine}`,
      whoNeeds: 'Everyone, but coders, engineers and video editors feel the difference most.',
      score: cpuScore,
      ...cpuRate,
    },
    {
      key: 'gpu',
      group: 'Performance',
      label: 'Graphics',
      value: a.gpu.dedicated ? `${a.gpu.label}${l.gpu_tgp_watts > 0 ? ` at ${l.gpu_tgp_watts}W` : ''}` : a.gpu.label,
      meaning: a.gpu.dedicated
        ? 'A separate graphics chip for games, 3D, video exports and AI. TGP (watts) is how much power it gets: the same chip name can be 40 to 65% slower at low watts.'
        : 'Graphics built into the processor. Fine for classes, YouTube, coding and light editing; not for heavy games or 3D.',
      verdict: a.gpu.dedicated
        ? `${tgpLine(l, a.gpu) || 'Dedicated graphics.'}${a.gpu.vramGb ? ` ${a.gpu.vramGb} GB of graphics memory.` : ''}`
        : 'No separate graphics card. Light games like Valorant at low settings only.',
      whoNeeds: 'Gamers, video editors, 3D / CAD users and AI students.',
      score: a.sub.gpu,
      ...r('gpu'),
    },
    {
      key: 'ram',
      group: 'Performance',
      label: 'RAM (memory)',
      value: `${l.ram_gb} GB ${l.ram_type}`,
      meaning: 'Short-term memory for open apps and tabs. Run out and the laptop slows down badly. 8 GB is the bare minimum today; 16 GB is the comfortable standard.',
      verdict: `${l.ram_gb >= 16 ? 'Comfortable for multitasking.' : 'Tight for heavy multitasking.'} ${a.ramSoldered ? 'It is soldered to the board, so you cannot add more later: buy the amount you need now.' : 'It can be upgraded later for a few thousand rupees.'}`,
      whoNeeds: 'Anyone who keeps many tabs open, codes, runs emulators or edits video.',
      score: a.sub.ram,
      ...r('ram'),
    },
    {
      key: 'storage',
      group: 'Performance',
      label: 'Storage',
      value: `${l.storage_gb >= 1000 ? `${l.storage_gb / 1000} TB` : `${l.storage_gb} GB`} ${l.storage_type === 'NVMe' ? 'NVMe SSD' : l.storage_type}`,
      meaning: 'Where your files, apps and games live. An NVMe SSD boots in seconds; size decides how much you can keep.',
      verdict: l.storage_gb >= 1000 ? 'Plenty of space for games and projects.' : l.storage_gb >= 512 ? 'Enough for most students; games fill it fast.' : 'Small: you will need cloud or an external drive.',
      whoNeeds: 'Gamers (games are 50 to 150 GB each) and video editors.',
      score: a.sub.storage,
      ...r('storage'),
    },
    {
      key: 'refresh',
      group: 'Screen',
      label: 'Refresh rate',
      value: assumed('display_hz') ? 'Not listed (likely 60 Hz)' : `${l.display_hz} Hz`,
      meaning: 'How many times per second the screen updates. 60 Hz is normal; 120 Hz and above makes scrolling and games look much smoother.',
      verdict: l.display_hz >= 144 ? 'Great for fast games.' : l.display_hz >= 120 ? 'Smooth everyday use and casual gaming.' : 'Normal screen; fine for study and work.',
      whoNeeds: 'Gamers most; everyone notices smoother scrolling.',
      score: a.sub.refresh,
      ...r('refresh'),
    },
    {
      key: 'colour',
      group: 'Screen',
      label: 'Colour accuracy',
      value: l.display_color_gamut ? `${l.display_color_gamut}% colour range, ${l.display_type}` : l.display_type,
      meaning: 'How true the colours look. Budget screens look washed out; OLED and high colour-range screens show real colours.',
      verdict: a.sub.colour >= 85 ? 'Rich, accurate colours: good for editing and movies.' : a.sub.colour >= 60 ? 'Decent colours for everyday use.' : 'Washed out colours: avoid for photo or video editing.',
      whoNeeds: 'Designers, photographers, video editors.',
      score: a.sub.colour,
      ...r('colour'),
    },
    {
      key: 'brightness',
      group: 'Screen',
      label: 'Brightness',
      value: assumed('display_nits') || !l.display_nits ? 'Not listed by the brand' : `${l.display_nits} nits`,
      meaning: 'How bright the screen gets. 300 nits is fine indoors; 400+ stays readable near windows and outdoors.',
      verdict: assumed('display_nits') ? 'The brand does not list brightness. Budget laptops are usually 250 to 300 nits, fine indoors.' : (l.display_nits ?? 0) >= 400 ? 'Bright enough for sunny rooms.' : (l.display_nits ?? 0) >= 300 ? 'Fine indoors.' : 'Dim: hard to use near windows.',
      whoNeeds: 'Anyone working near windows, in cafes or outdoors.',
      score: a.sub.brightness,
      ...r('brightness'),
    },
    {
      key: 'battery',
      group: 'Everyday',
      label: 'Battery',
      value: assumed('battery_wh') ? 'Not listed by the brand' : `${l.battery_wh} Wh`,
      meaning: 'Battery size in watt-hours. Bigger lasts longer, but an efficient processor matters as much as size. Gaming laptops drain fast.',
      verdict: assumed('battery_wh') ? 'The brand does not list the battery size, so we scored it cautiously.' : a.sub.battery >= 80 ? 'Lasts a full college day.' : a.sub.battery >= 55 ? 'About half a day of real use.' : 'Short: plan to sit near a socket.',
      whoNeeds: 'Students and anyone who works away from a desk.',
      score: a.sub.battery,
      ...r('battery'),
    },
    {
      key: 'portability',
      group: 'Everyday',
      label: 'Weight',
      value: `${l.weight_kg} kg`,
      meaning: 'Under 1.5 kg feels light in a bag. Above 2 kg is heavy to carry daily (plus a big charger for gaming laptops).',
      verdict: l.weight_kg <= 1.5 ? 'Light: easy to carry all day.' : l.weight_kg <= 1.9 ? 'Okay to carry.' : 'Heavy: better as a desk laptop.',
      whoNeeds: 'Anyone carrying it to college or office every day.',
      score: a.sub.portability,
      ...r('portability'),
    },
  ]

  return { analysis: a, rows, peersCount: peers.length }
}
