/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0F2942',
          light: '#1B3B5C',
          dark: '#0A1929',
        },
        brand: {
          blue: '#2563EB',
          sky: '#3B82F6',
          ice: '#EFF6FF',
          orange: '#2563EB',
          orangeHover: '#1D4ED8',
        },
        surface: {
          grey: '#F8FAFC',
          text: '#0F172A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
