import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "var(--brand-primary)",
        "primary-foreground": "var(--brand-primary-foreground)",
        "primary-soft": "var(--brand-primary-soft)",
        accent: "var(--brand-accent)",
        "accent-foreground": "var(--brand-accent-foreground)",
        surface: "var(--surface-bg)",
        "surface-2": "var(--surface-2)",
        card: "var(--card-bg)",
        "card-foreground": "var(--card-fg)",
        muted: "var(--text-muted)",
        border: "var(--border-color)",
        success: "var(--status-success)",
        danger: "var(--status-danger)",
        warning: "var(--status-warning)",
      },
      borderRadius: {
        card: "var(--card-radius)",
      },
      boxShadow: {
        card: "var(--card-shadow)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;