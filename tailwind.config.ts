import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#F7F8FA",
        ink: { DEFAULT: "#111827", soft: "#344054", muted: "#667085", faint: "#98A2B3" },
        line: { DEFAULT: "#E8EBEF", strong: "#D0D5DD" },
        brand: {
          DEFAULT: "#087F67",
          50: "#F0FAF6",
          100: "#DDF5ED",
          200: "#B6E9D7",
          300: "#7FD4B8",
          400: "#3DB592",
          500: "#12A383",
          600: "#087F67",
          700: "#066653",
          800: "#064F41",
          900: "#053B31",
        },
      },
      fontFamily: { sans: ["var(--font-geist-sans)", "ui-sans-serif", "system-ui", "sans-serif"] },
      borderRadius: { xl: "14px", "2xl": "18px", "3xl": "24px" },
      boxShadow: {
        card: "0 1px 2px rgba(16,24,40,0.04)",
        lift: "0 8px 24px -8px rgba(16,24,40,0.12)",
        pop: "0 20px 48px -16px rgba(16,24,40,0.22)",
      },
      keyframes: {
        "fade-up": { from: { opacity: "0", transform: "translateY(6px)" }, to: { opacity: "1", transform: "none" } },
        shimmer: { "100%": { transform: "translateX(100%)" } },
      },
      animation: { "fade-up": "fade-up .35s ease-out both" },
    },
  },
  plugins: [],
} satisfies Config;
