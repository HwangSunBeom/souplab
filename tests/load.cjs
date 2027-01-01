const path = require("node:path");
const { createJiti } = require("jiti");

module.exports = createJiti(__filename, {
  fsCache: false,
  alias: {
    "@": path.resolve(__dirname, "../src"),
    "server-only": require.resolve("next/dist/compiled/server-only/empty.js"),
  },
});
