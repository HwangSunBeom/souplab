/** @type {import("tailwindcss").Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "var(--canvas)",
        panel: "var(--panel)",
        raised: "var(--raised)",
        ink: "var(--ink)",
        muted: "var(--muted)",
        soft: "var(--soft)",
        line: "var(--line)",
        accent: "var(--accent)",
        tint: "var(--tint)",
        gold: "#ffc05c",
      },
    },
  },
  plugins: [],
};
