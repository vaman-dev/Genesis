# Genesis SEO implementation and verification

Date: 2026-12-10 (Asia/Kolkata)
Owner/integration: main agent; browser evidence: browser_qa; independent source review: production_reviewer
Comparison base: 12764d881c7adfd87ec409a7399da74e102bec12
Branch: seo/genesis-six-discovery
Canonical origin: https://www.gdxr.online/

## Scope and status

SEO implementation is locally verified. It is not yet deployed or verified in Google's index.
The user requires the same visible text, artwork, composition, section order and interactions.
No files in app/page.tsx, app/components, app/data, app/hooks, app/styles, app/globals.css,
public or design changed. package.json and package-lock.json also remain unchanged.
Existing title and description strings, font declarations, document classes and child order
are preserved. The added application/ld+json script is inert and renders no visible content.
No hidden keyword content, replacement headings, new landing page or UI rewrite was added.

The user explicitly deferred further security checks and dependency work. No such work
continues. A build failure observed before that instruction is recorded as a coverage/release
gap, rather than represented as a pass.

## Implemented

- app/lib/site-url.ts fixes the verified host at https://www.gdxr.online/.
- app/layout.tsx emits one homepage canonical, explicit index/follow metadata, a consistent
  Open Graph site name/URL/locale, and the existing image with its actual 1440 x 1024 dimensions.
- A single escaped WebSite JSON-LD block identifies GENESIS 6 with alternate names
  "Genesis Six" and "GENESIS 2027", its canonical homepage, language and existing description.
- app/robots.ts allows crawling and advertises the absolute canonical sitemap.
- app/sitemap.ts lists only the homepage; section fragments are not separate pages.
  No invented last-modified timestamps or ranking priority claims are included.
- next.config.ts permanently redirects the exact apex hostname to www, preserving path and
  query. The host regex escapes the literal dot and does not match lookalike hosts.
- /brochure and /documents/GENESIS_6_BROCHURE_.pdf retain their original PDF payloads and URLs,
  but both send Link: <https://www.gdxr.online/brochure>; rel="canonical".
- scripts/verify-seo.mjs supplies dependency-free repeatable checks against a running server.
  It normalizes equivalent root URL trailing slashes because Next serializes the canonical
  and Open Graph root URLs without a trailing slash.

Event rich-result markup was not added: public event listings disagree about round dates,
and the offline finalist event's invitation/eligibility and precise schedule need authoritative
verification. Existing website facts were preserved. FAQ rich-result markup, SearchAction,
fake reviews, extra keyword pages and llms.txt are not requirements for Google indexing and
were not added to inflate an SEO checklist.

## Live baseline observed before deployment

Direct HTTP inspection supplemented Exa because Exa's text extraction does not expose
reliable response headers or HTTP status codes for missing routes.

| URL/check | Observed result |
| --- | --- |
| https://www.gdxr.online/ | 200 HTML; no canonical link, og:url or og:site_name in inspected response |
| https://gdxr.online/ | 308 to https://www.gdxr.online/ |
| http://gdxr.online/ | 308 to https://gdxr.online/ |
| https://gdxr.online/brochure | 308 to https://www.gdxr.online/brochure |
| https://www.gdxr.online/robots.txt | 404 |
| https://www.gdxr.online/sitemap.xml | 404 |
| https://www.gdxr.online/assets/landing-master.webp | 200 image/webp |
| https://www.gdxr.online/icon.png | 200 image/png |
| Unknown URL under www | 404 |

These are live baseline observations, not evidence that the local changes have shipped.
Missing robots.txt alone does not prohibit Google crawling; the sitemap and canonical
changes improve discovery and consistency.

## Deterministic evidence

Environment: Windows, Node 24.14.1, locked Next.js 16.4.2, production artifact served through
next start on http://127.0.0.1:3100/. The server was stopped before the final build attempt.

| Check | Result | Evidence |
| --- | --- | --- |
| npm ci --no-audit --no-fund | Pass | 368 packages installed; package/lockfile content unchanged |
| Read installed Next metadata, robots, sitemap, JSON-LD and redirects documentation | Pass | node_modules/next/dist/docs/01-app |
| npm run lint | Pass | Exit 0, 0 errors and 129 warnings in unchanged files |
| Changed-file ESLint, including scripts/verify-seo.mjs | Pass | Exit 0, no findings |
| npx next typegen | Pass | Route types generated |
| npx tsc --noEmit | Pass | Exit 0, including a post-build run |
| npm run build | Fail | Both attempts compiled, typechecked and generated routes, then exited 1 with existing Next.js SecurityFatalError |
| git diff --check | Pass | No whitespace errors |
| git diff --exit-code HEAD -- app/page.tsx app/components app/data app/hooks app/styles app/globals.css public design package.json package-lock.json | Pass | No changes to UI, content, assets or dependencies |
| node scripts/verify-seo.mjs http://127.0.0.1:3100 | Pass | All 12 checks below passed |
| Google Search Console URL Inspection / Google-selected canonical | Not run | No connected Search Console account or verified ownership |
| Live post-deployment checks | Not run | No deployment authorized/performed |

The generated Next environment type-import change was restored to keep the tracked
implementation limited to SEO.

### Twelve HTTP checks

1. Homepage is 200 HTML with one correct canonical and no noindex header.
2. Original event title and exact description remain intact.
3. Open Graph identity, image, Twitter card and crawler directives are correct.
4. WebSite JSON-LD parses and contains the Genesis Six alias.
5. robots.txt is 200 text, permits crawling and references the correct sitemap.
6. sitemap.xml is 200 XML and contains only the canonical homepage.
7. Existing social image is 200 image/webp.
8. Both PDF URLs remain 200 application/pdf with the same brochure canonical Link.
9. Unknown page returns 404 and noindex.
10. Marketing query parameters do not change the homepage canonical.
11. Apex-host requests return 308 and preserve path/query.
12. WWW and lookalike hosts do not redirect, preventing canonical redirect loops.

## Browser evidence

Browser agent used existing headless Chrome 158.0.8127.108 through CDP; no browser/test
dependency was added and no external form was submitted.

| Criterion | Result | Observation |
| --- | --- | --- |
| Desktop 1440 x 900 and mobile 390 x 844 | Pass | Both load all original sections |
| Section order | Pass | Hero, Countdown, About, Timeline, Prize Pool, Memories, Sponsors, FAQ, Contact |
| Horizontal overflow | Pass | 0px in document and internal main scroller, both sizes |
| Runtime/console/network/HTTP errors | Pass | Zero captured during load and interaction smoke |
| Images | Pass | No completed broken images at either size |
| Rendered canonical/title/schema | Pass | Canonical resolves to www; original title; JSON-LD parses with Genesis Six |
| Mobile menu | Pass | Opens, Prize Pool navigation closes it and scrolls main to scrollTop=3588 |
| Keyboard FAQ | Pass | Native Enter opens the focused question; aria-expanded and answer visibility update; click closes |
| FAQ category | Pass | Technical category and associated panel update at both sizes |
| Reduced motion, mobile | Pass | All sections visible at opacity 1; Memories canvas absent, consistent with fallback |
| Pixel equality against a screenshot baseline | Not run | No baseline screenshots; source comparison establishes no UI file changes |
| Physical touch, screen reader, 200% zoom, other browsers | Not run | Outside the executed CDP smoke coverage |
| Core Web Vitals / Lighthouse / production field performance | Not run | No performance implementation changes or new performance claims |

Browser evidence is in the agent's in-memory CDP tool outputs dated 2026-12-10.
It is functional/DOM evidence, not a claim of pixel-identical screenshots.

## Exa research and sources

Exa reviewed ten search results across two angles (event discoverability and official
canonical/site-name guidance), with direct fetches of the primary documentation.
Exa found event listings on itch.io and Unstop, but that is not a Google ranking test.
A missing Exa search hit does not establish absence from Google's index.

- [Google site names and alternateName](https://developers.google.com/search/docs/appearance/site-names)
- [Google canonical URLs and PDF Link headers](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- [Google SEO starter guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)
- [Google recrawl requests](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)
- [Search Console URL Inspection](https://support.google.com/webmasters/answer/9012289)
- [Event structured-data eligibility](https://developers.google.com/search/docs/appearance/structured-data/event)
- [Existing organizer listing on itch.io](https://itch.io/jam/genesis-6)
- [Existing Unstop listing](https://unstop.com/hackathons/genesis-6-army-institute-of-technologypune-1836681)

## Remaining publishing and indexing steps

1. Resolve or explicitly accept the recorded build blocker through a separate owner decision.
   Dependency work is deferred at the user's request.
2. Obtain explicit approval to publish this exact SEO diff. No push, merge, deployment,
   hosting change or DNS change was performed. The user owns the production release;
   the current deployment artifact/ID is not accessible in this session.
3. After publication, run node scripts/verify-seo.mjs https://www.gdxr.online. Host-header
   redirect assertions are intentionally local-only; separately inspect apex/HTTP chains.
4. In the owner's Google Search Console, verify the gdxr.online Domain property (DNS) or
   https://www.gdxr.online/ URL-prefix property with the real verification token.
   No placeholder verification tag is added.
5. Submit https://www.gdxr.online/sitemap.xml, inspect the homepage, run the live test, and
   request indexing. Check Google's selected canonical in the indexed-data report later.
6. Monitor the exact queries "Genesis Six", "Genesis 6" and "Genesis 6 game jam"; record
   impressions, clicks and canonical selection. Do not equate an indexability test with
   actual inclusion or ranking.
7. Ask owners of the existing AIT/GDXR, itch.io and Unstop listings to link consistently to
   https://www.gdxr.online/ and reconcile their event facts. No third-party content was edited.

Google controls crawling, inclusion, snippets and ranking. Structured data and sitemaps
do not guarantee a result for a query or a first-place position. Google says recrawling can
take days to weeks and is not guaranteed even after a request.

For rollback of this unpublished work, restore only the owned SEO files against the
comparison base and remove their newly introduced helper/routes/verifier as a single set.
No rollback command was executed. After a future release, the deployment owner must retain
the previous deployment ID and recheck homepage, brochure, canonical and crawler routes
before selecting a rollback; a production rollback procedure has not been tested here.
