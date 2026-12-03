/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: { DEFAULT: '#1B6B3A', dark: '#134E2B' },
        pine: '#14532D',
        ink: '#132219',
        cream: '#F8FAF8',
        ivory: '#F8FAF8',
        sage: { DEFAULT: '#86B896', light: '#EFF7F1' },
        lime: '#A3E635',
        amberish: '#B7791F',
        clay: '#B4472F',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 6px 24px rgba(19, 34, 25, 0.05)',
        elevated: '0 16px 40px rgba(27, 107, 58, 0.12)',
      },
    },
  },
  plugins: [],
}
