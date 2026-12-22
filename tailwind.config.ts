import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Core surface + text
        canvas: "#F8FAFD",
        ink: "#0B2340",
        muted: "#566A87",
        faint: "#8EA3C2",
        line: "#DCE6F2",

        // Mode accents
        coral: "#FF5A3C", // social mode, and the brand checkmark
        blue: "#1B5FC4", // design mode

        // Status pairs: bg / fg. "Signed off" is branded coral, matching the
        // brand's own checkmark mark, rather than the conventional green.
        approved: { bg: "#FFE7E1", fg: "#0B2340" },
        pending: { bg: "#E6F1FD", fg: "#44597A" },
        changes: { bg: "#FFE0D9", fg: "#A92B14" },
        waiting: { bg: "#E6F1FD", fg: "#44597A" },
      },
      fontFamily: {
        serif: ["Funnel Display", "system-ui", "sans-serif"],
        sans: ["Funnel Sans", "system-ui", "sans-serif"],
      },
      borderWidth: {
        hairline: "0.5px",
      },
      borderRadius: {
        card: "16px",
        soft: "14px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(11, 35, 64, 0.04)",
        lift: "0 24px 50px -30px rgba(40, 90, 160, 0.4)",
      },
    },
  },
  plugins: [],
};
export default config;
