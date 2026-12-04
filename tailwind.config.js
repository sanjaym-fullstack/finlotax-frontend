/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './hooks/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'var(--font-inter)',
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
      },
      colors: {
        brand: {
          50: '#f4f8ff',
          100: '#e3f1fd',
          200: '#c7e8ff',
          300: '#93d3f3',
          400: '#27aae1',
          500: '#1c75bc',
          600: '#0f5a95',
          700: '#0c4a7c',
          800: '#0a3d66',
          900: '#08324f',
        },
        accent: {
          50: '#fff6f0',
          100: '#fde8db',
          200: '#fbd3ba',
          300: '#f1ab7c',
          400: '#e88c50',
          500: '#e37930',
          600: '#d66f23',
          700: '#b25818',
          800: '#8f4514',
          900: '#743a15',
        },
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(16, 24, 40, 0.06), 0 1px 3px 0 rgba(16, 24, 40, 0.1)',
      },
    },
  },
  plugins: [],
};
