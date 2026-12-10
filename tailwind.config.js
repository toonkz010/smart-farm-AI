/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './index.html',
    './assets/app.js',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Prompt', 'sans-serif'],
      },
      colors: {
        rice: {
          50: '#f2fbf7',
          100: '#d3f4e3',
          200: '#a9e8ca',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
        },
        soil: {
          50: '#fdf8f3',
          100: '#faeee1',
          200: '#f3d8bc',
          600: '#b45309',
          700: '#92400e',
          800: '#78350f',
          900: '#451a03',
        },
      },
    },
  },
  plugins: [],
};
