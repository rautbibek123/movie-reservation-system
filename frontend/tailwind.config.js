/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'cinema-dark': '#0a0a0a',
        'cinema-darker': '#050505',
        'cinema-gold': '#fbbf24',
        'cinema-silver': '#e5e7eb',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-cinema': 'linear-gradient(to bottom, #0a0a0a, #1a1a1a)',
      },
    },
  },
  plugins: [],
}
