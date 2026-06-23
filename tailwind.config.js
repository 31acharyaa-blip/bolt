/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: {
          950: '#060d1f',
          900: '#0b1228',
          800: '#111d3a',
          700: '#182448',
        },
        brand: {
          50:  '#eefcf5',
          100: '#d6f7e8',
          200: '#aeefce',
          300: '#74e0ab',
          400: '#38c984',
          500: '#15b06a',
          600: '#0a8d54',
        },
        accent: {
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        },
        sky2: {
          400: '#38bdf8',
          500: '#0ea5e9',
        },
      },
      borderRadius: {
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        glow: '0 0 28px -8px rgba(21,176,106,0.45)',
        card: '0 8px 32px -12px rgba(2,6,23,0.6)',
      },
    },
  },
  plugins: [],
};
