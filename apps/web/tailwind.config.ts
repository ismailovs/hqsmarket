import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        tg: {
          bg: "var(--tg-bg)",
          text: "var(--tg-text)",
          hint: "var(--tg-hint)",
          accent: "var(--tg-accent)",
          "accent-text": "var(--tg-accent-text)",
          secondary: "var(--tg-secondary)",
          border: "var(--tg-border)",
        },
        brand: {
          purple: "#6b5cff",
          "purple-light": "#b69cff",
          amber: "#f59e0b",
        },
      },
      borderRadius: {
        tg: "14px",
        "tg-lg": "18px",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(0,0,0,0.25)",
        btn: "0 4px 14px rgba(107, 92, 255, 0.25)",
      },
      animation: {
        "fade-in": "fadeIn 0.25s ease-out",
        "slide-up": "slideUp 0.3s ease-out",
      },
      keyframes: {
        fadeIn: { from: { opacity: "0" }, to: { opacity: "1" } },
        slideUp: { from: { opacity: "0", transform: "translateY(16px)" }, to: { opacity: "1", transform: "translateY(0)" } },
      },
    },
  },
  plugins: [],
};

export default config;
