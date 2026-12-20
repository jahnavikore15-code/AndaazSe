/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FFFDF9',
          100: '#FAF5EE',
          200: '#F2E8DA',
          300: '#E5D4BE',
        },
        terracotta: {
          500: '#C05621',
          600: '#9C4221',
          700: '#7B341E',
        },
        saffron: {
          400: '#F59E0B',
          500: '#D97706',
          600: '#B45309',
        },
        heritage: {
          500: '#2F5D50',
          600: '#244A3F',
          700: '#1B3830',
        },
        tamarind: {
          900: '#2D1E17',
          700: '#5C473C',
          500: '#8A7063',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
