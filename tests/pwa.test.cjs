const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const load = require("./load.cjs");

test("manifest icons exist at the advertised dimensions", () => {
  const manifest = load("@/app/manifest").default();
  assert.equal(manifest.start_url, "/");
  assert.equal(manifest.display, "standalone");
  assert.ok(manifest.icons.some((icon) => icon.purpose === "maskable"));
  for (const { src, sizes } of manifest.icons) {
    const data = fs.readFileSync("public" + src);
    assert.equal(data.subarray(1, 4).toString(), "PNG");
    assert.equal(data.readUInt32BE(16) + "x" + data.readUInt32BE(20), sizes);
  }
});

test("offline fallback handles page navigation only and leaves private requests alone", async () => {
  const handlers = {};
  const self = {
    location: { origin: "https://souplab.test" },
    addEventListener: (name, fn) => {
      handlers[name] = fn;
    },
  };
  vm.runInNewContext(fs.readFileSync("public/sw.js", "utf8"), {
    URL,
    self,
    fetch: async () => {
      throw new Error("No connection");
    },
    caches: { match: async (name) => fs.readFileSync("public" + name, "utf8") },
  });
  function visit(path, mode, method = "GET") {
    let result;
    handlers.fetch({
      request: { url: new URL(path, self.location.origin).href, mode, method },
      respondWith(value) {
        result = value;
      },
    });
    return result;
  }
  assert.match(await visit("/play/glass", "navigate"), /오프라인/);
  assert.equal(visit("/api/ask", "cors", "POST"), undefined);
  assert.equal(visit("/api/ask", "navigate"), undefined);
  assert.equal(visit("/play/train?_rsc=1", "cors"), undefined);
  assert.equal(visit("https://other.test", "navigate"), undefined);
});
