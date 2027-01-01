const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const load = require("./load.cjs");
const { resolveAdSense } = load("@/lib/adsense");

const publisher = "pub-1234567890123456";
const production = {
  VERCEL_ENV: "production",
  ADSENSE_PUBLISHER_ID: publisher,
  ADSENSE_HOME_SLOT: "0123456789",
  ADSENSE_ENABLED: "true",
};

test("unconfigured, local and preview builds do not advertise", () => {
  assert.equal(resolveAdSense({ VERCEL_ENV: "production" }), null);
  for (const VERCEL_ENV of [undefined, "development", "preview"]) {
    assert.equal(resolveAdSense({ ...production, VERCEL_ENV }), null);
  }
});

test("verification accepts both Google ID formats and never enables ads implicitly", () => {
  for (const ADSENSE_ENABLED of [undefined, "", "false", "1"]) {
    const config = resolveAdSense({ ...production, ADSENSE_ENABLED, ADSENSE_PUBLISHER_ID: "ca-" + publisher });
    assert.deepEqual(config, { publisher, client: "ca-" + publisher, homeSlot: undefined });
  }
  assert.equal(resolveAdSense(production).homeSlot, "0123456789");
});

test("invalid or missing IDs fail a production build with actionable errors", () => {
  for (const ADSENSE_PUBLISHER_ID of ["", "pub-123", publisher + "\nextra", "ca-ca-" + publisher]) {
    assert.throws(() => resolveAdSense({ ...production, ADSENSE_PUBLISHER_ID }), /ADSENSE_PUBLISHER_ID/);
  }
  for (const ADSENSE_HOME_SLOT of ["", undefined, "123abc", "123\n456"]) {
    assert.throws(() => resolveAdSense({ ...production, ADSENSE_HOME_SLOT }), /ADSENSE_HOME_SLOT/);
  }
});

test("public ads.txt lists the SoupLab publisher without requiring ad serving", () => {
  const text = readFileSync(require.resolve("../public/ads.txt"), "utf8");
  assert.equal(text, "google.com, pub-3804531540594594, DIRECT, f08c47fec0942fa0\n");
});
