/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  important: true,
  content: [
    './src/**/*.{js,jsx,ts,tsx}', // Simplify to include everything in src
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          green: "#10B981",
          yellow: "#edde0cff",
        },
      },
      keyframes: {
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        shimmer: "shimmer 1.6s linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
