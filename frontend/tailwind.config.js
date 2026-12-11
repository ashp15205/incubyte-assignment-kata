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
        incubyte: {
          teal: '#014D43',
          deep: '#003642',
          lime: '#D3FE73',
          cyan: '#5DC6D6',
          mint: '#F2FFF9',
        },
      },
      keyframes: {
        floatCard: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        scanSweep: {
          '0%': { top: '8%', opacity: '0.2' },
          '50%': { top: '86%', opacity: '1' },
          '100%': { top: '8%', opacity: '0.2' },
        },
        marqueeScroll: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        shimmerSlide: {
          '0%': { transform: 'translateX(-120%)' },
          '100%': { transform: 'translateX(220%)' },
        },
      },
      animation: {
        'float-slow': 'floatCard 4.5s ease-in-out infinite',
        'scan-sweep': 'scanSweep 2.8s ease-in-out infinite',
        'marquee-scroll': 'marqueeScroll 28s linear infinite',
        'shimmer-slide': 'shimmerSlide 3.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
