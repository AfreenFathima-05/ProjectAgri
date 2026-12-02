/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: { DEFAULT: '#1F5A38', dark: '#143D26' },
        ink: '#1C2420',
        cream: '#F6F4EE',
        sage: { DEFAULT: '#DCE5D8', light: '#EEF2EA' },
        lime: '#A8D81F',
        amberish: '#B7791F',
        clay: '#B4472F',
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'Segoe UI', 'Roboto', 'sans-serif'] },
    },
  },
  plugins: [],
}
