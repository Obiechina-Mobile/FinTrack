/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./global.css"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#14243A",
          dark: "#0E1B2B",
          secondary: "#203650",
          card: "#192B44",
          light: "#2B4764",
        },
        emerald: {
          DEFAULT: "#16A34A",
          dark: "#15803D",
          light: "#22C55E",
          soft: "#E8F7EE",
        },
        background: {
          DEFAULT: "#F7F9FC",
          card: "#FFFFFF",
          subtle: "#F1F5F9",
        },
        primaryText: "#172033",
        secondaryText: "#718096",
        expenseRed: {
          DEFAULT: "#DC2626",
          soft: "#FEE2E2",
        },
        warningAmber: {
          DEFAULT: "#D97706",
          soft: "#FEF3C7",
        },
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '24px',
      },
    },
  },
  plugins: [],
};
