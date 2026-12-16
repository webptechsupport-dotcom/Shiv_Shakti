import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#0F172A", 800: "#1E293B" },
        royal: "#2563EB",
        saffron: { DEFAULT: "#F97316", hover: "#EA580C" },
        canvas: "#F8FAFC",
        ink: { DEFAULT: "#1E293B", muted: "#64748B" },
      },
    },
  },
  plugins: [],
};

export default config;
