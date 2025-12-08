/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'primary-purple': '#2D2A4A',
        'primary-dark': '#1E1B33',
      }
    },
  },
  plugins: [],
}