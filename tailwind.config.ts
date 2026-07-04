import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // MDB Brand Colors
        mdb: {
          50: "#f0f4ff",
          100: "#dce6ff",
          200: "#b9ceff",
          300: "#85a9ff",
          400: "#4a7bff",
          500: "#1a4fff",
          600: "#0030f5",
          700: "#0024c4",
          800: "#001d9e",
          900: "#00177a",
          950: "#000d4a",
        },
        // MDB Geel (uit logo)
        "mdb-yellow": {
          DEFAULT: "#f5e642",
          light: "#faf3a0",
          dark: "#c9bb00",
        },
        // MDB Roze/Magenta (uit logo)
        "mdb-pink": {
          DEFAULT: "#e8187a",
          light: "#f7a8cc",
          dark: "#b5005e",
        },
        // MDB Cyaan/Blauw (uit logo)
        "mdb-cyan": {
          DEFAULT: "#00b4d8",
          light: "#90e0ef",
          dark: "#0077b6",
        },
        navy: {
          50: "#f0f3fa",
          100: "#dde4f3",
          200: "#c3ceea",
          300: "#9aaedd",
          400: "#6d88cc",
          500: "#4d6abf",
          600: "#3b54b0",
          700: "#3245a0",
          800: "#2d3c84",
          900: "#1e2a5e",
          950: "#141c42",
        },
        slate: {
          50: "#f8fafc",
          100: "#f1f5f9",
          200: "#e2e8f0",
          300: "#cbd5e1",
          400: "#94a3b8",
          500: "#64748b",
          600: "#475569",
          700: "#334155",
          800: "#1e293b",
          900: "#0f172a",
          950: "#020617",
        },
        success: {
          50: "#f0fdf4",
          500: "#22c55e",
          600: "#16a34a",
          700: "#15803d",
        },
        warning: {
          50: "#fffbeb",
          500: "#f59e0b",
          600: "#d97706",
          700: "#b45309",
        },
        danger: {
          50: "#fff1f2",
          500: "#ef4444",
          600: "#dc2626",
          700: "#b91c1c",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      fontSize: {
        "2xs": ["0.625rem", { lineHeight: "0.875rem" }],
      },
      boxShadow: {
        card: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)",
        "card-md":
          "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)",
        "card-lg":
          "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)",
        focus: "0 0 0 3px rgba(26, 79, 255, 0.3)",
      },
      borderRadius: {
        DEFAULT: "0.5rem",
      },
      animation: {
        "fade-in": "fadeIn 0.2s ease-in-out",
        "slide-in": "slideIn 0.2s ease-out",
        "slide-up": "slideUp 0.3s ease-out",
        shimmer: "shimmer 1.5s infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateX(-10px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
