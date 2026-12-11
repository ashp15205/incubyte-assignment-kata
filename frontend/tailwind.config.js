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
        sage: {
          DEFAULT: '#95ABA7',
          soft: '#EEF3F2',
          deep: '#6B8580',
        },
        charcoal: '#0A0A0A',
      },
    },
  },
  plugins: [],
};
