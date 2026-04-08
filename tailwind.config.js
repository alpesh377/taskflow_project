/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        slate: {
          50: '#EFF1F5',
          100: '#C3CCDA',
          200: '#8B9DB5',
          400: '#4D637E',
          600: '#2E3D52',
          700: '#243246',
          800: '#1C2A3A',
          900: '#0D1620',
        },
        sky: {
          50: '#E8F4FD',
          100: '#AAD9F5',
          200: '#63BAF0',
          400: '#2196D4',
          600: '#1A6FA0',
          800: '#0E4870',
          900: '#072840',
        },
      },
      fontFamily: {
        sans: ['System'],
      },
    },
  },
  plugins: [],
};