/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Logo palette: dark blue (primary), purple (secondary), mint teal (accent)
        primary: {
          DEFAULT: '#1e3a5f',
          dark: '#152a47',
          light: '#2d4d7a',
        },
        secondary: {
          DEFAULT: '#6b4c9a',
          dark: '#553a7d',
          light: '#8b6bb8',
        },
        accent: {
          DEFAULT: '#4dd4b4',
          dark: '#3db89a',
          light: '#6de0c4',
        },
        pearl: '#f5f3f8',
        charcoal: '#1e2433',
      },
      fontFamily: {
        sans: ['Poppins', 'system-ui', 'sans-serif'],
        display: ['Quicksand', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px rgba(30, 58, 95, 0.08)',
        'card-hover': '0 12px 40px rgba(30, 58, 95, 0.15)',
      },
    },
  },
  plugins: [],
};
