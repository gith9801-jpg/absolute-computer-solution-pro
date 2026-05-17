/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'dark-yellow': '#D4A017',
        'dark-green': '#1B4D3E',
      },
    },
  },
  plugins: [],
}