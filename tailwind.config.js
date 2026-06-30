/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e8f0f8',
          100: '#c5d8ed',
          200: '#9ebfe1',
          300: '#77a6d5',
          400: '#5a91cc',
          500: '#3d7dc3',
          600: '#2d6aad',
          700: '#1e5490',
          800: '#163A5F',
          900: '#0d2640',
          950: '#071529',
        },
        secondary: {
          50: '#faf9f6',
          100: '#f2ede3',
          200: '#e8dfc9',
          300: '#D8CFB8',
          400: '#c8bb9e',
          500: '#b5a47f',
          600: '#9e8c63',
          700: '#84724d',
          800: '#6a5a3c',
          900: '#4e4229',
        },
        neutral: {
          50: '#F5F6F8',
          100: '#eaecf0',
          200: '#d4d8e0',
          300: '#b8bfcc',
          400: '#97a0b3',
          500: '#7a8499',
          600: '#626d80',
          700: '#4f5867',
          800: '#3c4352',
          900: '#2a3040',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl: '12px',
        '2xl': '16px',
        '3xl': '20px',
      },
      boxShadow: {
        card: '0 2px 12px rgba(22, 58, 95, 0.08)',
        'card-hover': '0 8px 30px rgba(22, 58, 95, 0.15)',
        glass: '0 4px 24px rgba(22, 58, 95, 0.12)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-in-left': 'slideInLeft 0.3s ease-out',
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(20px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        slideInLeft: { from: { opacity: '0', transform: 'translateX(-20px)' }, to: { opacity: '1', transform: 'translateX(0)' } },
      },
    },
  },
  plugins: [],
};
