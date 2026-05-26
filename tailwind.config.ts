import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f0fdfa",
          100: "#ccfbf1",
          500: "#14b8a6",
          600: "#0d9488",
          700: "#0f766e"
        },
        danger: {
          100: "#fee2e2",
          600: "#dc2626",
          700: "#b91c1c"
        },
        warning: {
          100: "#fef3c7",
          700: "#b45309"
        }
      }
    }
  },
  plugins: []
};

export default config;
