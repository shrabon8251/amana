export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // AMANA tokens (from the live app): light blue/slate, dark deep navy.
        // `brand` = accent blue, `gold` = amber highlight, `navy` = dark surfaces.
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2457d6',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#0b1530',
        },
        navy: {
          800: '#16233f',
          900: '#121c31',
          950: '#0b1120',
        },
        gold: {
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        },
      },
      fontFamily: {
        display: ['Sora', 'sans-serif'],
        serif: ['Newsreader', 'Georgia', 'serif'],
        sans: ['"Hind Siliguri"', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
