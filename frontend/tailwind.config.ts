import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        "neon-blue": "#4CC9F0",
        "deep-violet": "#3A0CA3",
        "midnight": "#0B1020",
        "glass": "rgba(255,255,255,0.08)"
      },
      boxShadow: {
        "glow-sm": "0 0 12px rgba(76, 201, 240, 0.35)",
        "glow-md": "0 0 24px rgba(76, 201, 240, 0.4)",
        "glow-lg": "0 0 36px rgba(58, 12, 163, 0.5)"
      },
      backdropBlur: {
        "glass": "18px"
      },
      fontFamily: {
        display: ["\"Space Grotesk\"", "sans-serif"],
        body: ["\"Sora\"", "sans-serif"]
      }
    }
  },
  plugins: []
} satisfies Config;
