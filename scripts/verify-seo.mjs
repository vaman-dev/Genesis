import assert from "node:assert/strict";
import http from "node:http";
import https from "node:https";

const baseUrl = new URL(process.argv[2] ?? "http://127.0.0.1:3100");
const canonical = "https://www.gdxr.online/";
const rows = [];
async function request(path, { method = "GET", host } = {}) {
  const url = new URL(path, baseUrl);
  return new Promise((resolve, reject) => {
    const transport = url.protocol === "https:" ? https : http;
    const req = transport.request(url, {
      method,
      headers: host ? { Host: host } : {},
      timeout: 20000,
    }, (res) => {
      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () => resolve({
        status: res.statusCode, headers: res.headers,
        body: Buffer.concat(chunks).toString("utf8"),
      }));
    });
    req.on("timeout", () => req.destroy(new Error("Request timed out")));
    req.on("error", reject);
    req.end();
  });
}
function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
}
async function check(name, fn) {
  try {
    await fn();
    rows.push({ check: name, result: "Pass" });
  } catch (error) {
    rows.push({ check: name, result: "Fail", error: error.message });
    process.exitCode = 1;
  }
}
const home = await request("/");
await check("Homepage serves indexable HTML with one canonical", () => {
  assert.equal(home.status, 200);
  assert.match(home.headers["content-type"], /text\/html/);
  assert.doesNotMatch(home.headers["x-robots-tag"] ?? "", /noindex/i);
  const tags = [...home.body.matchAll(/<link\b[^>]*>/g)].map((m) => attributes(m[0]));
  const links = tags.filter((tag) => tag.rel === "canonical");
  assert.equal(links.length, 1);
  assert.equal(new URL(links[0].href).href, canonical);
});
await check("Original event title and description are intact", () => {
  assert.match(home.body, /<title>GENESIS 6 \(2027\) \| Game Jam &amp; Hackathon at AIT Pune<\/title>/);
  assert.ok(home.body.includes("Join the GDXR / AR-VR Club on 5–6 March 2027 for GENESIS 6, a 24-hour student game jam and hackathon at the Army Institute of Technology, Pune."));
});
const meta = [...home.body.matchAll(/<meta\b[^>]*>/g)].map((m) => attributes(m[0]));
await check("Social identity and crawler directives", () => {
  const content = (key) => meta.find((tag) => tag.name === key || tag.property === key)?.content;
  assert.equal(new URL(content("og:url")).href, canonical);
  assert.equal(content("og:site_name"), "GENESIS 6");
  assert.equal(content("og:image"), canonical + "assets/landing-master.webp");
  assert.equal(content("twitter:card"), "summary_large_image");
  assert.match(content("robots"), /index, follow/);
  assert.doesNotMatch(content("robots"), /noindex|nofollow/);
});
await check("WebSite JSON-LD includes Genesis Six and canonical URL", () => {
  const blocks = [...home.body.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  assert.equal(blocks.length, 1);
  const schema = JSON.parse(blocks[0][1]);
  assert.equal(schema["@type"], "WebSite");
  assert.equal(schema.url, canonical);
  assert.equal(schema.name, "GENESIS 6");
  assert.ok(schema.alternateName.includes("Genesis Six"));
});
await check("robots.txt allows crawlers and references canonical sitemap", async () => {
  const res = await request("/robots.txt");
  assert.equal(res.status, 200);
  assert.match(res.headers["content-type"], /text\/plain/);
  assert.match(res.body, /User-Agent: \*/i);
  assert.match(res.body, /Allow: \//);
  assert.ok(res.body.includes("Sitemap: " + canonical + "sitemap.xml"));
  assert.doesNotMatch(res.body, /Disallow: \/\s*$/m);
});
await check("XML sitemap contains only the canonical homepage", async () => {
  const res = await request("/sitemap.xml");
  assert.equal(res.status, 200);
  assert.match(res.headers["content-type"], /xml/);
  const locations = [...res.body.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(locations, [canonical]);
});
await check("Social artwork remains fetchable", async () => {
  const res = await request("/assets/landing-master.webp", { method: "HEAD" });
  assert.equal(res.status, 200);
  assert.match(res.headers["content-type"], /image\/webp/);
});
await check("Brochure responses retain PDFs and share a canonical Link header", async () => {
  for (const path of ["/brochure", "/documents/GENESIS_6_BROCHURE_.pdf"]) {
    const res = await request(path, { method: "HEAD" });
    assert.equal(res.status, 200);
    assert.match(res.headers["content-type"], /application\/pdf/);
    assert.equal(res.headers.link, '<https://www.gdxr.online/brochure>; rel="canonical"');
  }
});
await check("Unknown page remains 404 with noindex", async () => {
  const res = await request("/seo-check-nonexistent-page");
  assert.equal(res.status, 404);
  assert.match(res.body, /name="robots" content="noindex"/);
});
await check("Query-string homepage preserves its canonical", async () => {
  const res = await request("/?utm_source=seo-check");
  assert.equal(res.status, 200);
  const tag = [...res.body.matchAll(/<link\b[^>]*>/g)].map((m) => attributes(m[0])).find((entry) => entry.rel === "canonical");
  assert.equal(new URL(tag?.href).href, canonical);
});
// Host injection is meaningful only on the local Node server, not through a CDN.
if (["127.0.0.1", "localhost"].includes(baseUrl.hostname)) {
  await check("Apex redirects permanently, preserving path and query", async () => {
    const res = await request("/brochure?from=seo-check", { host: "gdxr.online" });
    assert.equal(res.status, 308);
    assert.equal(res.headers.location, canonical + "brochure?from=seo-check");
  });
  await check("WWW and lookalike hosts do not redirect", async () => {
    for (const host of ["www.gdxr.online", "gdxrxonline"]) {
      const res = await request("/", { host });
      assert.equal(res.status, 200);
      assert.equal(res.headers.location, undefined);
    }
  });
}
console.log(JSON.stringify({ baseUrl: baseUrl.toString(), checks: rows }, null, 2));
