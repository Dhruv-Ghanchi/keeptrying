/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: '#FAF9F6', // Off-white Alabaster
          surface: '#FFFFFF', // Pure white
          primary: '#1E293B', // Slate 800
          secondary: '#64748B', // Slate 500
          accent: '#FF5A5F', // Horizon Red
          border: '#E2E8F0', // Sleek separators
        }
      },
      fontFamily: {
        display: ['"Playfair Display"', '"Cal Sans"', 'serif'],
        sans: ['Inter', '"Geist Sans"', 'sans-serif'],
      },
      transitionTimingFunction: {
        'premium': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
}
