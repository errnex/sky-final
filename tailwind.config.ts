import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        pharos: {
          ink: "#08111f",
          muted: "#69777c",
          line: "#dfe9e8",
          soft: "#f5fbfa",
          accent: "#0f766e",
          accent2: "#4f9de8",
          deep: "#123733",
          success: "#15803d",
          warning: "#b45309",
          danger: "#b91c1c"
        }
      },
      boxShadow: {
        soft: "0 1px 2px rgba(8, 17, 31, 0.04), 0 14px 34px rgba(8, 17, 31, 0.06)",
        panel: "0 20px 60px rgba(26, 76, 74, 0.10)",
        button: "0 12px 24px rgba(15, 118, 110, 0.18)"
      }
    }
  },
  plugins: []
};

export default config;
