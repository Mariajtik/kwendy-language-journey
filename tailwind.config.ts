import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["Nunito", "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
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
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
        /** Kwendi semantic tokens — see DESIGN.md. Screens use these, not raw hex. */
        k: {
          paper: "hsl(var(--k-paper))",
          surface: "hsl(var(--k-surface))",
          sunken: "hsl(var(--k-sunken))",
          ink: {
            DEFAULT: "hsl(var(--k-ink))",
            muted: "hsl(var(--k-ink-muted))",
            subtle: "hsl(var(--k-ink-subtle))",
          },
          line: {
            DEFAULT: "hsl(var(--k-line))",
            strong: "hsl(var(--k-line-strong))",
          },
          red: {
            50: "hsl(var(--k-red-50))",
            500: "hsl(var(--k-red-500))",
            600: "hsl(var(--k-red-600))",
            700: "hsl(var(--k-red-700))",
          },
          yellow: {
            50: "hsl(var(--k-yellow-50))",
            500: "hsl(var(--k-yellow-500))",
            700: "hsl(var(--k-yellow-700))",
            800: "hsl(var(--k-yellow-800))",
          },
          green: {
            50: "hsl(var(--k-green-50))",
            500: "hsl(var(--k-green-500))",
            700: "hsl(var(--k-green-700))",
            800: "hsl(var(--k-green-800))",
          },
          blue: {
            50: "hsl(var(--k-blue-50))",
            500: "hsl(var(--k-blue-500))",
            700: "hsl(var(--k-blue-700))",
          },
          orange: "hsl(var(--k-orange-500))",
          brown: {
            50: "hsl(var(--k-brown-50))",
            DEFAULT: "hsl(var(--k-brown-500))",
            700: "hsl(var(--k-brown-700))",
            800: "hsl(var(--k-brown-800))",
          },
          purple: {
            DEFAULT: "hsl(var(--k-purple-500))",
            500: "hsl(var(--k-purple-500))",
            700: "hsl(var(--k-purple-700))",
          },
          indigo: {
            50: "hsl(var(--k-indigo-50))",
            500: "hsl(var(--k-indigo-500))",
            700: "hsl(var(--k-indigo-700))",
          },
          pink: "hsl(var(--k-pink-500))",
          scrim: "hsl(var(--k-scrim) / <alpha-value>)",
          night: {
            bg: "hsl(var(--k-night-bg))",
            top: "hsl(var(--k-night-bg-top))",
            bottom: "hsl(var(--k-night-bg-bottom))",
            surface: "hsl(var(--k-night-surface))",
            line: "hsl(var(--k-night-line))",
            ink: {
              DEFAULT: "hsl(var(--k-night-ink))",
              muted: "hsl(var(--k-night-ink-muted))",
            },
            focus: "hsl(var(--k-night-focus))",
          },
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        "k-sm": "var(--k-radius-sm)",
        "k-md": "var(--k-radius-md)",
        "k-lg": "var(--k-radius-lg)",
        "k-pill": "var(--k-radius-pill)",
      },
      boxShadow: {
        "k-rest": "var(--k-shadow-rest)",
        "k-raised": "var(--k-shadow-raised)",
        "k-overlay": "var(--k-shadow-overlay)",
      },
      transitionDuration: {
        kfast: "var(--k-dur-fast)",
        kbase: "var(--k-dur-base)",
        kslow: "var(--k-dur-slow)",
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
