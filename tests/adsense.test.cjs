const { test } = require("node:test");
const assert = require("node:assert/strict");
const load = require("./load.cjs");
const { resolveAdSense } = load("@/lib/adsense");
const { GET } = load("@/app/ads.txt/route");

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

test("ads.txt authorizes the verified publisher before ad serving, and is absent in Preview", async (t) => {
  for (const [key, value] of Object.entries({ ...production, ADSENSE_ENABLED: "false" })) {
    const previous = process.env[key];
    process.env[key] = value;
    t.after(() => {
      if (previous === undefined) delete process.env[key];
      else process.env[key] = previous;
    });
  }
  const response = GET();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /^text\/plain/);
  assert.equal(await response.text(), `google.com, ${publisher}, DIRECT, f08c47fec0942fa0\n`);
  process.env.VERCEL_ENV = "preview";
  assert.equal(GET().status, 404);
  process.env.VERCEL_ENV = "production";
  delete process.env.ADSENSE_PUBLISHER_ID;
  assert.equal(GET().status, 404);
});
