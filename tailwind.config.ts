import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        brand: {
          cream: {
            DEFAULT: "#F5EEDD",
            light: "#FDFBF7",
            surface: "#FAF6EE",
            border: "#E2D7BE",
            dark: "#DDD1B8",
          },
          rock: {
            DEFAULT: "#84B3CE",
            light: "#A4C7DC",
            dark: "#5E93B2",
            subtle: "#E4F0F6",
          },
          venice: {
            DEFAULT: "#16587B",
            light: "#217DAF",
            dark: "#0F3D55",
            hover: "#1A6891",
          },
          deep: {
            DEFAULT: "#0B2535",
            light: "#12374E",
            darker: "#06151F",
          },
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Oswald", "Barlow Condensed", "Impact", "sans-serif"],
        serif: ["var(--font-serif)", "Playfair Display", "Merino", "Georgia", "serif"],
      },
      boxShadow: {
        subtle: "0 1px 3px rgba(11, 37, 53, 0.05), 0 1px 2px rgba(11, 37, 53, 0.03)",
        card: "0 2px 8px -2px rgba(11, 37, 53, 0.08), 0 1px 4px -1px rgba(11, 37, 53, 0.04)",
        elevated: "0 10px 25px -5px rgba(11, 37, 53, 0.12), 0 8px 10px -6px rgba(11, 37, 53, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
