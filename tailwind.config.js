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
    },
  },
  plugins: [require("tailwindcss-animate")],
}
