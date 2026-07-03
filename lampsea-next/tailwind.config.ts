import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "bg-deep": "var(--bg-deep)",
        "bg-surface": "var(--bg-surface)",
        "glass-bg": "var(--glass-bg)",
        "glass-border": "var(--glass-border)",
        "neon-blue": "var(--neon-blue)",
        "neon-purple": "var(--neon-purple)",
        "neon-cyan": "var(--neon-cyan)",
        "neon-gold": "var(--neon-gold)",
        "text-primary": "var(--text-primary)",
        "text-secondary": "var(--text-secondary)",
        "text-muted": "var(--text-muted)",
      },
      backdropBlur: {
        glass: "20px",
      },
      borderRadius: {
        "glass-lg": "16px",
        "glass-md": "12px",
        "glass-sm": "8px",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(0, 0, 0, 0.3)",
        "glass-hover": "0 12px 48px rgba(0, 0, 0, 0.4)",
      },
    },
  },
  plugins: [],
};

export default config;
