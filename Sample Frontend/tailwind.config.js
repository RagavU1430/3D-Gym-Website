/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0B0D10',
        surface: '#12151A',
        card: '#181C22',
        ink: '#F5F7FA',
        muted: '#94A3B8',
        accent: 'var(--accent)',
      },
      fontFamily: {
        display: ['"Anton"', 'Impact', 'sans-serif'],
        grotesk: ['"Space Grotesk"', '"Inter"', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        card: '18px',
      },
    },
  },
  plugins: [],
};
