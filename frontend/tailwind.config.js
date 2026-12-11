/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"DM Sans"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        sans: ['"Space Grotesk"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        mono: ['"Space Mono"', 'monospace'],
        hindi: ['"Noto Sans Devanagari"', '"Space Grotesk"', 'sans-serif'],
      },
      colors: {
        cream: {
          DEFAULT: '#FAF7F0',
          soft: '#FFFFF4',
          sand: '#F2ECE1',
        },
        forest: {
          DEFAULT: '#034F46',
          dark: '#023B34',
          soft: '#E7F1EF',
        },
        saffron: {
          DEFAULT: '#D96B27',
          soft: '#FDF1E8',
          glow: '#F4A261',
        },
        lavender: {
          DEFAULT: '#8D7CE4',
          soft: '#F2EFFD',
        },
        ink: '#1A1A1A',
      },
    },
  },
  plugins: [],
};
