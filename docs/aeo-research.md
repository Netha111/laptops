# AEO / GEO research for laptick.com (Dec 2026)

How AI assistants and answer engines find, cite and recommend a site, applied to laptick.com (India laptop recommendations, Next.js SSR, about 180 pages).

Researched 2026-12-25. Labels: **[Official]** = vendor documentation. **[Vendor study]** = SEO tool company research, often from their own data, not peer reviewed. **[Report]** = press or single tests. **[Academic]** = peer reviewed.

---

## 0. Bottom line

1. Every assistant still sits on top of a classic search index (Bing, Google, Brave, or its own crawler). If laptick is not indexed and ranking reasonably in those indexes, nothing else matters. AEO is mostly SEO plus bot access plus off-site mentions.
2. The biggest lever for "best laptop under X" queries is **being mentioned by other sites** (listicles, Reddit, YouTube), not on-page tricks. Brand web mentions correlate far more with AI visibility than backlinks.
3. On-page, what helps: answer in the first 30 to 40% of the page, comparison tables, specific dated facts and prices, visible freshness, real author. Schema and llms.txt show little or no measurable citation lift.
4. ChatGPT Shopping product carousels are fed by merchant feeds and product pages. A review/affiliate site cannot be in the carousel itself, but it can be a cited source in the text answer and its reviews can feed the "review summaries".
5. AI recommendation lists are highly random run to run (SparkToro: under 1% identical lists). Measure frequency of mentions across many runs, not "rank".

---

## 1. Which index each assistant uses, and what to do

| Assistant | Index / retrieval | What laptick must do |
|---|---|---|
| **ChatGPT search** | Hybrid. OpenAI says: its own crawler (OAI-SearchBot), Bing, licensed partners **[Official]**. Aug 2025 report (The Information) that OpenAI also pulled Google results via SerpApi; not confirmed **[Report]**. Ahrefs (118,931 fan-out queries) found only 6.82% of ChatGPT results in Google top 10 and concluded a hybrid of Google, Bing, own index, third-party APIs **[Vendor study]**. Seer (Feb 2025): 87% of SearchGPT citations matched Bing top results **[Vendor study]**. | Allow `OAI-SearchBot` (opting out means "will not be shown in ChatGPT search answers" **[Official]**). Be indexed in Bing (Bing Webmaster Tools + IndexNow) and Google. |
| **ChatGPT shopping** | Merchant feeds (Shopify Catalog, direct feeds via chatgpt.com/merchants, ACP feed spec) plus crawled product pages. Review summaries generated "from public websites" **[Official]**. | Not a merchant, so not in the carousel. Be crawlable so review content can be used; be cited in the text answer. See section 6. |
| **Claude (web search)** | Brave Search API. Brave is listed as Anthropic subprocessor for web search; Simon Willison matched Claude citations 1:1 with Brave results (Mar 2025) **[Official subprocessor list + Report]**. Plus Claude-SearchBot own crawl "to improve search result quality" **[Official]**. | Allow `Claude-SearchBot` and `Claude-User`. Make sure Brave indexes the site: check `site:laptick.com` on search.brave.com; Brave has a URL submission form; Brave discovers partly via Brave browser users (Web Discovery Project), so real traffic helps. |
| **Perplexity** | Own index (in-house crawler, hundreds of billions of pages, sold as Search API); also partners with third-party crawlers **[Official FAQ]**. Vespa now used only for some parts. | Allow `PerplexityBot` (indexing, "not used to crawl content for AI foundation models" **[Official]**) and `Perplexity-User`. Check that the CDN/WAF does not challenge it. |
| **Grok (xAI)** | Its own Web Search and X Search tools run on xAI servers **[Official docs]**; xAI does not name the web index and publishes no crawler documentation. Third-party directories list `GrokBot`, `xAI-Grok`, `Grok-DeepSearch`, `GrokBot-LinkPreview`, `xAI-SearchBot`, all unverified. X posts are a first-class source. | Do not block anything Grok-ish. Post laptick pages/comparisons on X so X Search can find them. |
| **Google AI Overviews / AI Mode** | Google Search index, Googlebot. Eligibility = indexed + eligible for a snippet, "no additional technical requirements" **[Official]**. `Google-Extended` does NOT affect AI Overviews/AI Mode; it controls Gemini training and Gemini app/Vertex grounding **[Official]**. AI Mode is live for everyone in India (English, Hindi); AI shopping in Gemini app + AI Mode in India since Apr 2026 **[Official Google India blog]**. | Normal Google SEO + Search Console. Allow `Google-Extended` too (laptick wants Gemini app grounding). |
| **Microsoft Copilot** | Bing index, same crawl/index/rank foundation as Bing **[Official]**. Bing Webmaster Tools AI Performance report (public preview Feb 2026, more insights June 2026) shows Copilot + Bing AI summary citations, grounding queries, cited pages **[Official]**. IndexNow "helps ensure AI systems reference the most current version of a page" **[Official, unquantified]**. | Bing Webmaster Tools + IndexNow. Watch the AI Performance report weekly; it is the only first-party citation data any vendor gives. |
| Others | DuckDuckGo AI answers (`DuckAssistBot`, Bing-based results), Meta AI (`meta-webindexer`, `meta-externalagent`), Apple (`Applebot`), Amazon (`Amzn-SearchBot`), Mistral Le Chat (`MistralAI-Index`, `MistralAI-User`). | Allow. |

### Robots.txt tokens: citations vs training

Citation / search-relevant (ALLOW these, they decide whether laptick can be cited):

| Vendor | Token | Role |
|---|---|---|
| OpenAI | `OAI-SearchBot` | ChatGPT search index. **Most important.** |
| OpenAI | `ChatGPT-User` | Live fetch when a user asks; robots.txt "may not apply" (removed compliance language Dec 9 2025) **[Official]** |
| Anthropic | `Claude-SearchBot` | Claude search index |
| Anthropic | `Claude-User` | Live fetch for a user query; Anthropic says it honors robots.txt |
| Perplexity | `PerplexityBot` | Perplexity index |
| Perplexity | `Perplexity-User` | Live fetch; generally ignores robots.txt |
| Microsoft | `bingbot` | Bing, Copilot, and indirectly ChatGPT, DuckDuckGo |
| Google | `Googlebot` | Google Search, AI Overviews, AI Mode |
| Google | `Google-Extended` | Control token only (no crawler). Gemini app + Vertex grounding and training |
| Apple | `Applebot` | Siri / Spotlight / Apple search |
| Meta | `meta-webindexer` | Meta AI search |
| Meta | `meta-externalfetcher` | Meta AI user link fetch |
| Amazon | `Amzn-SearchBot`, `Amzn-User` | Alexa+/Rufus search and fetch |
| DuckDuckGo | `DuckAssistBot` | DuckDuckGo AI answers |
| Mistral | `MistralAI-Index`, `MistralAI-User` | Le Chat search |
| xAI | `GrokBot`, `xAI-Grok`, `Grok-DeepSearch`, `GrokBot-LinkPreview`, `xAI-SearchBot` | Unofficial tokens; harmless to allow |

Training-only (choice is a business decision; for a small site that WANTS to be recommended, allowing is recommended, because model knowledge of "laptick" as a brand only comes from training data):

`GPTBot`, `ClaudeBot`, `Applebot-Extended` (control token), `meta-externalagent`, `CCBot`, `Amazonbot`, `MistralAI-Training`, `Bytespider` (ByteDance, undocumented, compliance unverified; no upside for India, block or ignore).

Note: OpenAI says if both GPTBot and OAI-SearchBot are allowed it "may use one crawl's results for both purposes" **[Official]**.

### Rendering
AI crawlers (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, PerplexityBot, Bytespider, Meta) do not execute JavaScript; they download JS files but never run them (Vercel + MERJ crawl logs, Dec 2024; corroborated by a 2026 Search Engine Land test) **[Vendor study]**. laptick is server-rendered, good. Anything rendered client-side only (filters, the chat at `/chat`, the find-my-laptop result) is invisible to them. Keep key facts (specs, price, verdict, ranking tables) in the initial HTML.

---

## 2. Content patterns that get cited

| Finding | Source | Label |
|---|---|---|
| Adding citations to sources, quotations and statistics raised visibility in generative engine answers by up to 40%, up to 37% on Perplexity; effect varies by domain; keyword stuffing did not help | Princeton GEO paper, Aggarwal et al., KDD 2024 (arXiv 2311.09735) | **[Academic]** |
| "Best X" listicles = 43.8% of page types ChatGPT cited across 750 top-of-funnel prompts / 26,283 URLs; for physical products a brand's own list appeared in only 4% of responses (third-party lists dominate) | Ahrefs, Dec 2025 | **[Vendor study]** |
| Listicles get cited as sources but AI may still recommend a different brand than the list's #1 | Ahrefs follow-up experiment | **[Vendor study]** |
| 44.2% of citations come from the first 30% of the page; another analysis of 11,002 pages: 64% from first 40% | Secondary write-ups (Growth Memo / TripleDart) | **[Vendor study]** |
| Comparison tables were the only on-page feature that survived statistical controls (23% of cited pages vs 17.8% of skipped); FAQ schema showed no difference | TripleDart analysis | **[Vendor study]** |
| Freshness: 73% of ChatGPT and 65% of Perplexity citations were updated within a year; over a quarter of "fresh" pages were 2+ years old but maintained | Seer Interactive, 4,124 cited pages, Mar-Jun 2026 | **[Vendor study]** |
| ChatGPT-cited content averages 2.6 years old vs 3.9 for AI Overviews (AI prefers fresher than Google organic) | Ahrefs, 17M URLs | **[Vendor study]** |
| Only 12% of AI-cited URLs rank in Google top 10 for the original prompt (fan-out queries matter: AI searches sub-queries like "best laptop under 50000 for coding India 2026") | Ahrefs | **[Vendor study]** |
| ChatGPT and Perplexity share only about 11% of cited domains for the same queries | 680M citation analysis (secondary) | **[Vendor study]** |

What this means for laptick pages:
- First 100 words of every `/best/*` page: the direct answer ("Best laptop under 50,000 in India (Dec 2026): X for most people, Y for gaming, Z for students") with price and date.
- A comparison table near the top (model, CPU, RAM, SSD, display, battery, weight, current price in INR, best for).
- Specific, checkable facts with dates: "Price on Amazon.in on 20 Dec 2026: Rs 48,990". Statistics and sourced claims (benchmark numbers, battery test results).
- Visible "Last updated" date and a short changelog ("Dec 2026: replaced X, price drop on Y"). Actually refresh monthly; AI rewards maintained pages.
- Cover fan-out sub-queries as H2s: per use case (coding, video editing, students, gaming), per brand, per city availability, "vs" questions.
- Original data is the strongest differentiator: own price history in INR, own scoring method, a laptop-picker dataset ("most chosen budgets by Indian students") that others can cite.

## 3. Structured data

- Google: "structured data is not required for generative AI search" and no special schema needed for AI Overviews/AI Mode; keep using it for rich results; must match visible content **[Official]**. A Dec 2026 Search Central Live slide (reported, not in docs) said AI Mode uses entities built from indexed markup rather than reading raw JSON-LD at query time **[Report]**.
- Ahrefs controlled study (May 2026): 1,885 pages that added JSON-LD vs 4,000 controls, Aug 2025 to Mar 2026: no meaningful citation lift in AI Overviews, AI Mode or ChatGPT **[Vendor study]**. Caveat: all pages were already heavily cited.
- Observational: cited pages are about 3x more likely to have JSON-LD (Ahrefs); Rankability 4.8% vs 2.9% citation rate with schema. Correlation, likely because better-built sites use schema **[Vendor study]**.
- Verdict: keep schema for Google rich results and entity clarity (Organization with `sameAs`, Person author, Product + Offer in INR, ItemList on best pages, BreadcrumbList). Do not expect citation gains from adding more. laptick already ships Product, Offer, Review, Rating, ItemList, FAQPage, BreadcrumbList, Organization, Article/BlogPosting. Gap: laptop page Review author is `Organization`, switch to a real `Person` with a profile page.

## 4. llms.txt

- Ahrefs (137K domains, May 2026): about 28% publish llms.txt; 97% of those files got zero requests in a month; most fetchers were not AI bots; ChatGPT/Perplexity retrieval bots were about 1% of llms.txt requests **[Vendor study]**.
- SE Ranking (about 300K domains): no clear effect on AI citations **[Vendor study]**. Other logs: 408 llms.txt requests in 500M+ AI bot visits (Limy); 84 in 62,100 (Otterly).
- Google's AI optimization guide lists llms.txt among things you do not need for AI Overviews/AI Mode **[Official]**.
- No major vendor (OpenAI, Anthropic, Google, Perplexity) has said its search crawler uses llms.txt for ranking or citation.
- Verdict: optional, 15 minutes, near-zero expected impact. Fine to add a simple one (it can help agents/coding tools), but do not prioritize it.

## 5. Off-site signals

- Ahrefs (75,000 brands, May 2025): branded web mentions had the strongest correlation with AI Overview brand visibility (Spearman 0.664), then branded anchors (0.527), branded search volume (0.392); backlinks only 0.218. Top quartile by mentions averaged about 169 AI Overview mentions vs about 14 for the next quartile **[Vendor study, correlation]**.
- Reddit and YouTube are among the most cited domains everywhere, but shares swing by platform, month and category: Semrush June 2025 had Reddit at 40.1% of LLM references; Goodie AI (6.1M citations, 2026) had YouTube 39.2% vs Reddit 20.3% of social citations; BrightEdge saw Reddit's AI Overview share on ecommerce queries fall 28% to 17% in 11 weeks while YouTube doubled; Semrush Sept 2026 had Reddit in 53.2% of AI Overview gift prompts; Profound found Reddit about a third of ChatGPT shopping citations (June 2026); Tinuiti: Perplexity pulls 31% of citations from social **[Vendor studies]**.
- Implication: for "best laptop under 50000 India", AI answers pull from Reddit (r/IndianGaming, r/LaptopDealsIndia, r/developersIndia, r/india), YouTube reviews (Indian tech channels), big Indian publishers (Digit, 91mobiles, Smartprix, Gadgets360, BGR India, Times of India Gadgets), Amazon.in/Flipkart. laptick gets recommended when it is mentioned in those places.
- Wikipedia/Wikidata: important for entity understanding of established brands; laptick is not notable enough for a Wikipedia article; do not try. A Wikidata item is low value at this stage.
- Quora: still appears in some citations, lower priority than Reddit/YouTube.

## 6. ChatGPT Shopping and product feeds

- Products in the shopping carousel come from "structured metadata from first-party and third-party providers"; merchants ranked by availability, price, quality, and whether seller is maker/primary seller; results "are not ads" and not influenced by partnerships; Shopify merchants are included via Shopify Catalog; other merchants apply at chatgpt.com/merchants and follow the Product Feed spec **[Official]**.
- Feeds follow the Agentic Commerce Protocol (OpenAI + Stripe, latest spec 2026-04-17). Instant Checkout was scaled back in March 2026; approach is now discovery-first **[Report]**. Direct feed application reportedly waitlisted **[Report]**.
- Profound (June 2026, about 1M offers): 88.29% of offers came from crawled product pages, feeds grew from 4.3% to about 20% of retrievals, feed offers took position 1 about 99.9% of the time **[Vendor study]**.
- Review summaries in product cards are generated "from public websites" and are "not verified by OpenAI" **[Official]**. This is the door for laptick: crawlable, specific review verdicts can feed those summaries and text citations.
- A non-merchant review/affiliate site **cannot** submit to the product feed (feeds are for sellers with checkout/offers). No program exists for publishers to be in the carousel. laptick can appear as a **cited source in the prose answer** around the carousel, and in non-shopping ChatGPT search answers.
- India: ChatGPT shopping in India is early and partner-led (GoKwik + PayU D2C integration July 2026; Razorpay/NPCI pilot) **[Report]**. Google AI Mode and Gemini app shopping are live in India (English + Hindi) **[Official]**, so Google is the bigger AI shopping surface for Indian laptop buyers right now.

---

## 7. Prioritized checklist for laptick.com

Impact = expected effect on AI citations/recommendations. Effort: S = under 2 h, M = half day to 2 days, L = ongoing.

| # | Action | Effort | Impact | Notes |
|---|---|---|---|---|
| 1 | Replace robots.txt with explicit allow list (section 8); keep `/api/`, `/admin/`, `/result` disallowed | S | High (insurance) | Current `User-agent: *` already allows all; explicit groups make intent clear and survive future edits. Confirm no Vercel firewall / bot-protection rule challenges AI bots (check Vercel Firewall logs for OAI-SearchBot, PerplexityBot, Claude-SearchBot hits). |
| 2 | Bing Webmaster Tools: verify, submit sitemap, import from GSC; turn on IndexNow (ping on every laptop/price/post update from the weekly ingest cron) | S | High | Feeds Copilot, DuckDuckGo, likely part of ChatGPT. AI Performance report = free citation tracking. |
| 3 | Google Search Console: sitemap, check all ~180 pages indexed, fix "Crawled, not indexed" | S | High | AI Overviews/AI Mode need index + snippet eligibility. Biggest AI surface in India. |
| 4 | Check Brave index (`site:laptick.com` on search.brave.com), submit missing URLs | S | Med-High | Brave powers Claude web search. |
| 5 | Answer-first rewrite of every `/best/*` page: 2-3 sentence verdict with picks, INR prices, month/year in first 100 words | M | High | First 30-40% of page earns most citations. |
| 6 | Comparison table above the fold on every best page and buying guide, in plain HTML (no client-side render) | M | High | Only on-page feature that survived controls in one study. |
| 7 | Visible "Last updated DD Mon YYYY" + "What changed" note on best/laptop pages; monthly price + pick refresh driven by the data, and matching `dateModified` | M then L | High | Freshness is a consistent citation factor, strongest on Perplexity. Do real updates, not date bumps. |
| 8 | Fan-out coverage: H2 sections and pages for the sub-questions AI generates (use case x budget x brand, "X vs Y", "is X worth it in India 2026", which laptop for engineering students / CA / coding / video editing) | M-L | High | Only 12% of AI citations rank top 10 for the original prompt; the rest come from sub-queries. |
| 9 | Publish original data: INR price history per laptop, own scoring method page ("How we rank"), a quarterly "Indian laptop price index" or "what budget students actually pick" from find-my-laptop usage | M | High | Original stats = citable by publishers and AI (GEO paper: statistics/citations up to +40%). Also earns mentions (#11). |
| 10 | Real author E-E-A-T: Person author with bio page, photo, credentials, LinkedIn/X `sameAs`; methodology and "how we test" page; switch laptop page Review author from Organization to Person | S-M | Med | Signals trust to Google; helps assistants describe the source. |
| 11 | Earn third-party mentions in Indian tech media and "best laptop" listicles: pitch the data from #9 to Digit, 91mobiles, Smartprix, Gadgets360, BGR India, YourStory, Inc42; guest pieces; HARO-style queries | L | Very High | Brand mentions are the strongest correlate (0.664) of AI visibility. |
| 12 | Reddit + YouTube presence: genuinely helpful answers in r/IndianGaming, r/LaptopDealsIndia, r/developersIndia, r/StudentsIndia linking laptick only where useful; a laptick YouTube channel or Shorts of "best laptop under X (month)" that mirror the pages; reach out to small Indian tech YouTubers to cite the tool | L | High | Reddit/YouTube are top cited domains for product queries across ChatGPT, Perplexity, AI Overviews. Follow subreddit rules; no spam. |
| 13 | X (Twitter) posting of every refreshed best page and price drop | S, then L | Med (Grok) | Grok searches X natively. |
| 14 | Keep schema tidy, not more: Organization with `sameAs`, Person author, Product+Offer (INR, availability, priceValidUntil), ItemList on best pages, BreadcrumbList; validate in Rich Results Test | S | Low-Med | Helps Google rich results; no proven AI citation lift. Already mostly in place. |
| 15 | Measure: monthly script running 30-50 India laptop prompts x 10 runs across ChatGPT, Perplexity, Claude, Gemini (APIs with search), log brand mention frequency and cited domains; plus Bing AI Performance + server-log AI bot hits + GA4 referrals from chatgpt.com, perplexity.ai, gemini, copilot | M | Med (enables everything else) | Lists vary run to run (<1% identical); track frequency, not rank. |
| (16) | llms.txt with links to best pages and methodology | S | Very low | Optional. No evidence of effect. |
| (17) | Make sure `/find-my-laptop` and `/chat` outputs that are worth citing exist as static SSR pages (the shareable `/share` pages if they are useful, otherwise keep noindex) | M | Low-Med | AI crawlers do not run JS. |

India-specific notes:
- Google AI Mode / AI Overviews / Gemini shopping are the largest AI surfaces for Indian buyers today (Hindi + English); ChatGPT shopping in India is still partner-led. Prioritize Google, then ChatGPT text answers.
- Always use INR, Indian retailers (Amazon.in, Flipkart, Croma, Reliance Digital, brand stores), Indian model numbers/SKUs (often differ from US), GST-inclusive prices, Indian warranty/service-center notes. These are facts global sites lack, which makes laptick the better source for India-scoped fan-out queries.
- Consider Hindi versions of the top 5 best pages later (AI Mode Hindi), only if they can be maintained.
- Budget page names should match how Indians query: "under 30000", "under 40000", "under 50000", "under 60000", "under 70000", "under 1 lakh".

---

## 8. Recommended robots.txt

```
# laptick.com robots.txt
# Search + AI answer engines: allowed (citations depend on these)

User-agent: Googlebot
User-agent: Bingbot
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: Claude-SearchBot
User-agent: Claude-User
User-agent: PerplexityBot
User-agent: Perplexity-User
User-agent: Applebot
User-agent: DuckAssistBot
User-agent: meta-webindexer
User-agent: meta-externalfetcher
User-agent: Amzn-SearchBot
User-agent: Amzn-User
User-agent: MistralAI-Index
User-agent: MistralAI-User
User-agent: GrokBot
User-agent: xAI-Grok
User-agent: Grok-DeepSearch
User-agent: xAI-SearchBot
Allow: /
Disallow: /api/
Disallow: /admin/
Disallow: /result

# AI training / grounding: allowed so models learn the laptick brand
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: meta-externalagent
User-agent: Amazonbot
User-agent: CCBot
User-agent: MistralAI-Training
Allow: /
Disallow: /api/
Disallow: /admin/
Disallow: /result

# No India upside, undocumented compliance
User-agent: Bytespider
Disallow: /

User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin/
Disallow: /result

Sitemap: https://laptick.com/sitemap.xml
```

Notes: grouped `User-agent` lines sharing one rule set are valid per RFC 9309. A bot obeys only its most specific matching group, so each group repeats the disallows. Tokens are case-insensitive. ChatGPT-User and Perplexity-User may ignore robots.txt anyway (user-initiated).

---

## Sources

Official
- OpenAI crawlers: https://developers.openai.com/api/docs/bots
- ChatGPT shopping help: https://help.openai.com/en/articles/11128490
- OpenAI commerce / ACP key concepts: https://developers.openai.com/commerce/guides/key-concepts
- Anthropic crawlers: https://support.claude.com/en/articles/8896518
- Perplexity crawlers: https://docs.perplexity.ai/guides/perplexitybot ; robots FAQ: https://hub-prod.perplexity.ai/hub/technical-faq/how-does-perplexity-follow-robots-txt
- Google AI features and your website: https://developers.google.com/search/docs/appearance/ai-features
- Google succeeding in AI search (May 2025): https://developers.google.com/search/blog/2025/05/succeeding-in-ai-search
- Google-Extended: https://developers.google.com/crawling/docs/google-extended
- Bing AI Performance (Feb 2026): https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview ; June 2026 update: https://blogs.bing.com/search/June-2026/New-AI-Visibility-Insights-in-Bing-Webmaster-Tools-Intents-Topics-Citation-Share-Compare
- xAI web search tool: https://docs.x.ai/developers/tools/web-search.md
- Google AI Mode India: https://blog.google/intl/en-in/products/google-search-introducing-ai-mode-in-india/

Academic
- GEO, Aggarwal et al., KDD 2024: https://arxiv.org/abs/2311.09735

Vendor studies / reports
- Claude uses Brave (Simon Willison): https://simonwillison.net/2025/Mar/21/anthropic-use-brave/
- Ahrefs, ChatGPT vs Google fan-out: https://ahrefs.com/blog/is-chatgpt-really-powered-by-google/
- Ahrefs, AI vs Google top 10 overlap: https://ahrefs.com/blog/ai-search-overlap/
- Seer, 87% SearchGPT citations match Bing: https://www.seerinteractive.com/insights/87-percent-of-searchgpt-citations-match-bings-top-results
- SerpApi report: https://searchengineland.com/openai-chatgpt-serpapi-google-search-results-461226
- Ahrefs, schema and AI citations: https://ahrefs.com/blog/schema-ai-citations/
- Ahrefs, llms.txt 137K sites: https://ahrefs.com/blog/llmstxt-study/
- Optimizely llms.txt roundup: https://www.optimizely.com/field-notes/articles/does-llms-txt-work/
- Ahrefs, 75K brands AI Overview correlation: https://ahrefs.com/blog/ai-overview-brand-correlation/
- Ahrefs, best lists research: https://ahrefs.com/blog/best-lists-research/
- Seer, content recency 2026: https://www.seerinteractive.com/insights/study-content-recencys-impact-on-ai-visibility-in-2026
- Profound, ChatGPT shopping deep dive: https://www.tryprofound.com/blog/chatgpt-shopping-deep-dive
- SparkToro AI recommendation consistency (coverage): https://searchengineland.com/ai-recommendation-lists-rarely-repeat-study-468076
- Reddit/YouTube citation shares: https://www.semrush.com/blog/ai-citations-social-media-ugc/ ; https://www.emarketer.com/content/youtube-overtakes-reddit-top-cited-source-ai-answers ; https://tinuiti.com/blog/search/ai-citations/
- Vercel, AI crawlers and JS: https://vercel.com/blog/the-rise-of-the-ai-crawler
- SEJ AI crawler list Nov 2026: https://www.searchenginejournal.com/complete-crawler-list-for-ai-user-agents-nov-2026/588766/
- ChatGPT shopping India (GoKwik/PayU): https://www.businesstoday.in/technology/artificial-intelligence/story/chatgpt-now-a-shopping-destination-what-gokwik-and-payus-chatgpt-integration-means-for-online-shopping-in-india-545933-2026-07-29

Caveat: most quantified findings come from SEO vendors' own datasets and some figures were read from secondary coverage, not the original report. Treat exact percentages as directional.
