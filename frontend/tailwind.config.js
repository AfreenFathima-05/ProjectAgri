/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: { DEFAULT: '#123C2D', dark: '#173B2F' },
        pine: '#173B2F',
        ink: '#17251E',
        cream: '#F7F7EF',
        ivory: '#F7F7EF',
        sage: { DEFAULT: '#A7BA91', light: '#EEF2E6' },
        lime: '#C5DD83',
        amberish: '#B7791F',
        clay: '#B4472F',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(23, 37, 30, 0.06)',
        elevated: '0 18px 45px rgba(18, 60, 45, 0.12)',
      },
    },
  },
  plugins: [],
}
