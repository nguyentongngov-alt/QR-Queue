/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#162114',
          deep: '#0E160D',
          soft: '#1F2C1C',
          line: '#2A3827',
        },
        gold: {
          DEFAULT: '#FFEACF',
          soft: '#F7DDB5',
          dim: '#C9B28A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 10px 40px -10px rgba(0,0,0,0.45)',
        glow: '0 0 0 1px rgba(255,234,207,0.25), 0 8px 40px -12px rgba(255,234,207,0.35)',
      },
      animation: {
        'pulse-slow': 'pulse 2.6s cubic-bezier(0.4,0,0.6,1) infinite',
        shimmer: 'shimmer 2.4s linear infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
}
