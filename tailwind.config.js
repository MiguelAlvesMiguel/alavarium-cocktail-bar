/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0b0a09', coal: '#15120f', soot: '#1e1a16',
        bone: '#f3ecdf', paper: '#e9dfcd', amber: '#e3a455', copper: '#b9682c', smoke: '#a69c8d',
      },
      fontFamily: {
        display: ['"Instrument Serif"', 'Georgia', 'serif'],
        label: ['"Josefin Sans Variable"', 'system-ui', 'sans-serif'],
        body: ['"Instrument Sans Variable"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
