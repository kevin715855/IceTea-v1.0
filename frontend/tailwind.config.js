/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // Dòng này cực quan trọng để quét file React
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}