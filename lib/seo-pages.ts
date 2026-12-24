/**
 * "Best laptop for ..." landing pages, chosen from how Indian buyers actually
 * search (Search Console Sep-Dec 2026 + common Indian query patterns):
 * budgets in rupees AND words ("50 thousand", "1 lakh 20 thousand"),
 * branch-wise student searches, and person-based searches (office, home, business).
 *
 * Keep this list hand-curated. Do NOT generate hundreds of variations:
 * Google treats mass template pages as scaled content abuse.
 */
import type { FinderInput } from './engine/score'

export interface SeoPage {
  slug: string
  /** H1 and title core */
  h1: string
  title: string
  description: string
  /** How people also phrase it, woven into the intro */
  alsoSearched: string
  intro: string
  input: FinderInput
  /** Existing blog guide that owns this topic (link instead of competing) */
  guide?: string
  group: 'Budget' | 'Students' | 'People' | 'Use'
}

const base = { software: [] as string[], stretch: false, carry: 'sometimes' as const, os: 'any' as const }

function budgetPage(amount: number, words: string, label: string, slug: string): SeoPage {
  return {
    slug,
    group: 'Budget',
    h1: `Best laptop under ${label} in India`,
    title: `Best Laptop Under ${label} in India (${words}): Honest Picks for 2026`,
    description: `The best laptops under ${label} (${words}) in India, scored on real specs for students, office work and everyday use. Prices, reasons and one honest weakness for each.`,
    alsoSearched: `laptop under ${words}, best laptop under ${amount}, ${label} laptop for students`,
    intro: `If your budget is ${label} (${words}), these are the laptops that give you the most for your money right now. We scored every laptop in our list on processor speed and cores, RAM, screen, battery and weight, so you can see exactly why each one made the cut.`,
    input: { ...base, use: 'everyday', budget: amount },
  }
}

export const SEO_PAGES: SeoPage[] = [
  budgetPage(40000, '40 thousand', '₹40,000', 'laptop-under-40000'),
  budgetPage(50000, '50 thousand', '₹50,000', 'laptop-under-50000'),
  { ...budgetPage(60000, '60 thousand', '₹60,000', 'laptop-under-60000'), guide: 'best-laptop-for-students-under-60k-india-2026' },
  budgetPage(70000, '70 thousand', '₹70,000', 'laptop-under-70000'),
  budgetPage(80000, '80 thousand', '₹80,000', 'laptop-under-80000'),
  budgetPage(100000, '1 lakh', '₹1 Lakh', 'laptop-under-1-lakh'),
  budgetPage(150000, '1.5 lakh', '₹1.5 Lakh', 'laptop-under-1-5-lakh'),
  budgetPage(200000, '2 lakh', '₹2 Lakh', 'laptop-under-2-lakh'),

  {
    slug: 'laptop-for-btech-cse-students',
    group: 'Students',
    h1: 'Best laptop for B.Tech CSE students',
    title: 'Best Laptop for B.Tech CSE Students in India: Coding, DSA and Projects',
    description: 'Best laptops for CSE and IT students in India: fast processor for coding, 16 GB RAM for Android Studio and many tabs, battery for a full college day. Picks at every budget.',
    alsoSearched: 'best laptop for computer science students, laptop for btech cse, laptop for coding students india',
    intro: 'CSE students need a fast single core for coding tools, 16 GB RAM for Android Studio and many browser tabs, and a battery that survives labs and lectures. You do not need a heavy gaming laptop for first year coding.',
    input: { ...base, use: 'college', branch: 'cse', software: ['vscode', 'android'], budget: 80000, stretch: true, carry: 'daily' },
  },
  {
    slug: 'laptop-for-mechanical-engineering-students',
    group: 'Students',
    h1: 'Best laptop for mechanical engineering students',
    title: 'Best Laptop for Mechanical Engineering Students: AutoCAD, SolidWorks, ANSYS',
    description: 'Laptops that run AutoCAD, SolidWorks, CATIA and ANSYS smoothly for mechanical engineering students in India. Why single-core speed, 16 GB RAM and a dedicated GPU matter.',
    alsoSearched: 'laptop for solidworks students, laptop for autocad india, best laptop for mechanical engineering',
    intro: 'SolidWorks and AutoCAD lean on one fast processor core, big assemblies need 16 to 32 GB RAM, and a dedicated graphics card keeps 3D views smooth. These picks meet all three without wasting money.',
    input: { ...base, use: 'college', branch: 'mech', software: ['autocad', 'solidworks'], budget: 100000, stretch: true, os: 'windows' },
  },
  {
    slug: 'laptop-for-civil-engineering-students',
    group: 'Students',
    h1: 'Best laptop for civil engineering students',
    title: 'Best Laptop for Civil Engineering Students: AutoCAD, Revit, STAAD',
    description: 'Best laptops for civil engineering students in India that handle AutoCAD, Revit and STAAD Pro, with picks for tight budgets and recommendations on RAM and graphics.',
    alsoSearched: 'laptop for autocad and revit, laptop for civil engineering india',
    intro: 'Civil students spend hours in AutoCAD, Revit and STAAD. A fast processor, 16 GB RAM and at least an entry dedicated graphics card make drawings and 3D models smooth.',
    input: { ...base, use: 'college', branch: 'civil', software: ['autocad'], budget: 80000, stretch: true, os: 'windows' },
  },
  {
    slug: 'laptop-for-ece-eee-students',
    group: 'Students',
    h1: 'Best laptop for ECE and EEE students',
    title: 'Best Laptop for ECE / EEE Students: MATLAB, Coding and Simulations',
    description: 'Laptops for ECE and EEE students in India that run MATLAB, circuit simulators and coding tools comfortably, with long battery for college days.',
    alsoSearched: 'laptop for matlab students, best laptop for electronics engineering',
    intro: 'ECE and EEE students mix MATLAB, simulators and some coding. 16 GB RAM and a modern processor matter more than a gaming graphics card.',
    input: { ...base, use: 'college', branch: 'ece', software: ['matlab'], budget: 80000, stretch: true, carry: 'daily' },
  },
  {
    slug: 'laptop-for-ai-ml-data-science',
    group: 'Students',
    h1: 'Best laptop for AI, ML and data science students',
    title: 'Best Laptop for AI / ML and Data Science Students in India (NVIDIA GPU Picks)',
    description: 'Best laptops for machine learning and data science in India: NVIDIA graphics with enough VRAM, 16 to 32 GB RAM and strong multi-core processors, at student budgets.',
    alsoSearched: 'laptop for machine learning india, laptop for data science students, laptop with cuda',
    intro: 'Training models runs on an NVIDIA graphics card (CUDA) and eats RAM. These picks balance GPU power, RAM and price for AI and data science students.',
    input: { ...base, use: 'college', branch: 'aiml', software: ['python-ml'], budget: 120000, stretch: true },
  },
  {
    slug: 'laptop-for-programming-under-60000',
    group: 'Use',
    h1: 'Best laptop for coding under ₹60,000',
    title: 'Best Laptop for Programming Under ₹60,000 in India (60 thousand)',
    description: 'The best laptops for coding under ₹60,000 in India: fast processors, 16 GB RAM and long battery for developers and CSE students on a budget.',
    alsoSearched: 'coding laptop under 60000, programming laptop under 60k',
    intro: 'Under ₹60,000 you can get a genuinely good coding laptop if you prioritise 16 GB RAM and a modern processor over flashy extras.',
    input: { ...base, use: 'coding', software: ['vscode'], budget: 60000, stretch: true, carry: 'daily' },
    guide: 'best-laptop-for-programming-india',
  },
  {
    slug: 'cheapest-gaming-laptop-india',
    group: 'Use',
    h1: 'Cheapest gaming laptops in India right now',
    title: 'Cheapest Gaming Laptop in India (2026): Real RTX Laptops Under 1 Lakh',
    description: 'The cheapest real gaming laptops in India right now, with RTX graphics ranked by actual power (TGP). Why gaming laptop prices rose in 2026 and what you get under ₹1 lakh.',
    alsoSearched: 'gaming laptop under 80000, cheapest rtx laptop india, budget gaming laptop under 1 lakh',
    intro: 'Laptop prices in India rose sharply in 2026 because memory got much more expensive. Today there is no real RTX gaming laptop in stock under about ₹89,000. These are the cheapest ones that still play modern games properly, ranked by the graphics power they actually get.',
    input: { ...base, use: 'gaming', software: ['gta'], budget: 100000, stretch: true, carry: 'desk', os: 'windows', priorities: ['value'] },
    guide: 'best-gaming-laptop-under-120000-india',
  },
  {
    slug: 'gaming-laptop-under-1-lakh',
    group: 'Use',
    h1: 'Best gaming laptop under ₹1 lakh',
    title: 'Best Gaming Laptop Under 1 Lakh in India (₹1,00,000): RTX 3050 / 4050 Picks Ranked by TGP',
    description: 'Best gaming laptops under ₹1 lakh in India in 2026: RTX 3050 and RTX 4050 laptops ranked by real wattage (TGP), screen and cooling, with honest weaknesses.',
    alsoSearched: 'gaming laptop under 100000, best gaming laptop under 1 lakh rtx 4060',
    intro: 'After the 2026 price rise, ₹1 lakh buys an RTX 3050 or RTX 4050 gaming laptop. That still runs most games well at 1080p if the graphics chip gets enough power (TGP), which is how we rank them.',
    input: { ...base, use: 'gaming', software: ['gta'], budget: 100000, carry: 'desk', os: 'windows' },
    guide: 'best-gaming-laptop-under-120000-india',
  },
  {
    slug: 'laptop-for-video-editing',
    group: 'Use',
    h1: 'Best laptop for video editing',
    title: 'Best Laptop for Video Editing in India: Premiere Pro, DaVinci, Reels and YouTube',
    description: 'Best laptops for video editing in India for Premiere Pro and DaVinci Resolve: many cores, NVIDIA graphics, 16 to 32 GB RAM and colour accurate screens.',
    alsoSearched: 'laptop for premiere pro india, laptop for youtube editing, laptop for reels editing',
    intro: 'Editing reels and YouTube videos needs many processor cores, a graphics card for faster exports, enough RAM for the timeline and a screen with true colours.',
    input: { ...base, use: 'editing', software: ['premiere'], budget: 120000, stretch: true },
    guide: 'best-laptops-for-video-editing-under-100k-india-2026',
  },
  {
    slug: 'laptop-for-office-work',
    group: 'People',
    h1: 'Best laptop for office work and working professionals',
    title: 'Best Laptop for Office Work in India: Excel, Teams Calls and Travel',
    description: 'Best laptops for working professionals in India: light, long battery, bright screen and 16 GB RAM for Excel, Teams and Zoom calls all day.',
    alsoSearched: 'laptop for working professionals, laptop for office use india, laptop for excel and zoom',
    intro: 'For office work you need reliability, a battery that lasts through meetings, a bright screen and a laptop light enough to carry. Gaming specs are wasted money here.',
    input: { ...base, use: 'office', software: ['office', 'calls'], budget: 80000, stretch: true, carry: 'daily', priorities: ['battery', 'light'] },
  },
  {
    slug: 'laptop-for-home-use-and-kids-online-classes',
    group: 'People',
    h1: 'Best laptop for home use and kids online classes',
    title: 'Best Laptop for Home Use and Kids Online Classes in India (Family Laptop)',
    description: 'Simple, reliable family laptops in India for kids online classes, movies, video calls and browsing. Good screen, decent battery, no wasted money.',
    alsoSearched: 'laptop for kids online classes, family laptop india, laptop for home use',
    intro: 'A family laptop should be simple, reliable and pleasant to use: a clear screen for classes and movies, a decent webcam experience for calls and enough RAM to stay smooth for years.',
    input: { ...base, use: 'family', software: ['kids', 'movies', 'calls'], budget: 60000, stretch: true, carry: 'desk', priorities: ['value', 'bigscreen'] },
  },
  {
    slug: 'laptop-for-business-and-tally',
    group: 'People',
    h1: 'Best laptop for business owners and Tally',
    title: 'Best Laptop for Small Business, Tally and Accounts in India',
    description: 'Best laptops for small business owners and accountants in India: Tally, billing, Excel and meetings, with reliable build and long battery.',
    alsoSearched: 'laptop for tally, laptop for accounts, laptop for small business india',
    intro: 'Tally, billing software and Excel run on any modern laptop. What matters is reliability, 16 GB RAM for big sheets, battery and a good keyboard for long data entry.',
    input: { ...base, use: 'business', software: ['office', 'calls'], budget: 70000, stretch: true, priorities: ['value'] },
  },
  {
    slug: 'laptop-for-commerce-students',
    group: 'Students',
    h1: 'Best laptop for B.Com, BBA and MBA students',
    title: 'Best Laptop for B.Com, BBA and MBA Students in India',
    description: 'Light, long-battery laptops for commerce and management students in India: Excel, presentations, online classes and Tally, without overspending.',
    alsoSearched: 'laptop for bcom students, laptop for mba students india, laptop for bba',
    intro: 'Commerce and management students need a light laptop with great battery for Excel, presentations and classes. Save money on graphics, spend it on battery and weight.',
    input: { ...base, use: 'college', branch: 'commerce', software: ['office'], budget: 60000, stretch: true, carry: 'daily', priorities: ['battery', 'light'] },
  },
]

export function getSeoPage(slug: string): SeoPage | undefined {
  return SEO_PAGES.find((p) => p.slug === slug)
}
