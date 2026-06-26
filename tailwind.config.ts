import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        board: {
          50:  "#edf6f0",
          100: "#d0e9d9",
          200: "#a3d3b6",
          300: "#6db990",
          400: "#3d9e6e",
          500: "#1a6e47",
          600: "#155938",
          700: "#10442b",
          800: "#0b301e",
          900: "#061d12",
        },
        chalk: {
          50:  "#fefefe",
          100: "#f8f7f4",
          200: "#ede9df",
          300: "#ddd6c8",
          400: "#c9bfac",
          500: "#b0a48d",
        },
        wood: {
          100: "#fdf0e0",
          200: "#f6d9aa",
          300: "#e9bb72",
          400: "#d69c47",
          500: "#b87d2e",
          600: "#8f5e20",
        },
        ink: {
          50:  "#f5f5f0",
          100: "#e8e8de",
          200: "#c8c8b4",
          300: "#a0a080",
          400: "#787860",
          500: "#585840",
          600: "#3a3a28",
          700: "#252518",
          800: "#141410",
          900: "#080808",
        },
        primary:         "#1a6e47",
        "primary-light": "#edf6f0",
        "primary-hover": "#155938",
        accent:          "#d69c47",
        danger:          "#c0392b",
        "danger-light":  "#fdf1f0",
        success:         "#27ae60",
        "success-light": "#f0faf4",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "ui-sans-serif", "system-ui"],
        mono: ["var(--font-geist-mono)", "ui-monospace"],
      },
      boxShadow: {
        chalk:    "0 2px 8px 0 rgba(26,110,71,0.08), 0 0 0 1px rgba(26,110,71,0.06)",
        "chalk-md":"0 4px 20px 0 rgba(26,110,71,0.12), 0 0 0 1px rgba(26,110,71,0.08)",
        "chalk-lg":"0 10px 40px 0 rgba(26,110,71,0.16), 0 0 0 1px rgba(26,110,71,0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
