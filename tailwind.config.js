/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1A3C2B',
          light: '#2E5540',
          dark: '#11291D',
          hover: '#224D37',
        },
        accent: {
          DEFAULT: '#7FB069',
          light: '#9FC98D',
          dark: '#5E9346',
          hover: '#6FA458',
        },
        cream: {
          DEFAULT: '#F5F0E8',
          light: '#FAF8F5',
          dark: '#E8DFD0',
          card: '#FFFFFF',
        },
        charcoal: {
          DEFAULT: '#2D2D2D',
          light: '#555555',
          dark: '#1A1A1A',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      borderRadius: {
        'card': '16px',
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(26, 60, 43, 0.08)',
        'soft-hover': '0 10px 30px -4px rgba(26, 60, 43, 0.15)',
        'inner-soft': 'inset 0 2px 8px 0 rgba(0, 0, 0, 0.05)',
      }
    },
  },
  plugins: [],
}
