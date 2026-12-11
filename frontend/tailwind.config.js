/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Rethink Sans"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        display: ['"Doto"', '"JetBrains Mono"', 'monospace'],
        mono: ['"JetBrains Mono"', 'monospace'],
        hindi: ['"Noto Sans Devanagari"', '"Rethink Sans"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
