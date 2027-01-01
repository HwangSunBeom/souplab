const { test } = require("node:test");
const assert = require("node:assert/strict");
const load = require("./load.cjs");
const { resolveSite, publicMetadata } = load("@/lib/site");
const robots = load("@/app/robots").default;
const sitemap = load("@/app/sitemap").default;
const production = {
  VERCEL_ENV: "production",
  VERCEL_URL: "souplab-123.test.vercel.app",
  VERCEL_PROJECT_PRODUCTION_URL: "souplab-test.vercel.app",
  SITE_URL: "https://souplab.beom.world",
};

function environment(t, values) {
  for (const [name, value] of Object.entries(values)) {
    const old = process.env[name];
    process.env[name] = value;
    t.after(() => {
      if (old === undefined) delete process.env[name];
      else process.env[name] = old;
    });
  }
}

test("local development and the first Vercel build do not require a custom domain", () => {
  assert.equal(resolveSite({}).url.origin, "http://localhost:3000");
  const first = { ...production, SITE_URL: "" };
  assert.equal(resolveSite(first).url.origin, "https://souplab-test.vercel.app");
  assert.equal(
    resolveSite({ ...first, VERCEL_PROJECT_PRODUCTION_URL: "" }).url.origin,
    "https://" + first.VERCEL_URL,
  );
});

test("production uses the SoupLab subdomain in public pages and social links", async (t) => {
  environment(t, production);
  const origin = production.SITE_URL;
  const meta = publicMetadata("/play/glass", "/art/glass.webp");
  assert.equal(meta.alternates.canonical.href, origin + "/play/glass");
  assert.equal(meta.openGraph.url.href, meta.alternates.canonical.href);
  assert.equal(meta.openGraph.images[0].href, origin + "/art/glass.webp");
  assert.equal(robots().sitemap, origin + "/sitemap.xml");
  const pages = await sitemap();
  assert.equal(pages.length, 10);
  assert.ok(pages.every(({ url }) => new URL(url).origin === origin));
  assert.ok(!pages.some(({ url }) => /library|local-|api\//.test(url)));
});

test("preview is isolated from the production URL and excluded from search", async (t) => {
  environment(t, { ...production, VERCEL_ENV: "preview" });
  assert.equal(resolveSite().preview, true);
  assert.equal(resolveSite().url.hostname, production.VERCEL_URL);
  assert.equal(robots().rules.disallow, "/");
  assert.equal(robots().sitemap, undefined);
  assert.deepEqual(await sitemap(), []);
});

test("invalid public origins stop the build instead of generating incorrect external links", () => {
  for (const SITE_URL of [
    "http://localhost:3000",
    "http://souplab.beom.world",
    "https://example.com/play",
    "https://user:pw@example.com",
    "https://example.com/?a=1",
  ]) {
    assert.throws(() => resolveSite({ ...production, SITE_URL }), /SITE_URL/);
  }
  assert.throws(() => resolveSite({ VERCEL_ENV: "production" }), /Vercel/);
});
