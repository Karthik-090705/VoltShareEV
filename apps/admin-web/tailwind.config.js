/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        volt: {
          primary: '#006948',
          'primary-container': '#00855d',
          'primary-light': '#68dba9',
          'primary-fixed': '#85f8c4',
          obsidian: '#0f172a',
          surface: '#f8f9ff',
          'surface-card': '#ffffff',
          'surface-container': '#e5eeff',
          'surface-container-low': '#eff4ff',
          text: '#0b1c30',
          muted: '#565e74',
          cyan: '#06b6d4',
          border: '#e2e8f0',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
