import type { Config } from "tailwindcss";

// Values from the New Supertex design system (tokens.json)
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: { DEFAULT: "1rem", md: "2rem" }, screens: { "2xl": "1200px" } },
    extend: {
      colors: {
        navy: { DEFAULT: "#12234A", 800: "#1A4B81", 900: "#0B1630" },
        brand: { DEFAULT: "#2D5BB1", deep: "#1A4B81", 50: "#E8EEF8" },
        teal: { DEFAULT: "#47C0AA", 700: "#127A6B", 50: "#EAF6F3" },
        ink: "#12234A",
        slate: { DEFAULT: "#526880", 400: "#8796AB" },
        line: { DEFAULT: "#DCE3EB", strong: "#8796AB" },
        paper: "#F4F6F8",
      },
      fontFamily: {
        sans: ["var(--font-plex-ar)", "Segoe UI", "Tahoma", "sans-serif"],
        ar: ["var(--font-plex-ar)", "Segoe UI", "Tahoma", "sans-serif"],
        display: ["var(--font-cairo)", "Segoe UI", "Tahoma", "sans-serif"],
      },
      borderRadius: { DEFAULT: "10px", sm: "6px", md: "10px", lg: "16px" },
      boxShadow: {
        card: "0 1px 2px rgba(18,35,74,0.06), 0 4px 16px rgba(18,35,74,0.06)",
        raised: "0 8px 32px rgba(18,35,74,0.12)",
      },
      maxWidth: { prose: "62ch" },
    },
  },
  plugins: [],
} satisfies Config;
