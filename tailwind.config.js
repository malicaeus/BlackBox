/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Legacy token names are preserved so every component (including
        // StealthMode) inherits the new identity without a rewrite —
        // only the values changed, from neon cyberpunk to warm gold/glass.
        'cyber-black': '#0b0a09',   // page ink
        'cyber-dark': '#161310',    // solid panel fallback (non-glass contexts)
        'cyber-blue': '#c9a96e',    // primary accent — gold
        'cyber-purple': '#a998ae',  // secondary accent — muted plum
        'cyber-green': '#93aa8d',   // success — sage
        'cyber-yellow': '#d9c08b',  // highlight — champagne
        'cyber-red': '#b56f66',     // error — rosewood
        'cyber-pink': '#c7a189',    // rare accent — terracotta

        ink: '#0b0a09',
        'ink-soft': '#141210',
        paper: '#f4efe4',
        'paper-dim': '#a89f8f',
        gold: {
          DEFAULT: '#c9a96e',
          soft: '#e4d3a4',
          dim: '#8a774f',
        },
      },
      fontFamily: {
        'display': ['"Cormorant Garamond"', 'ui-serif', 'Georgia', 'serif'],
        'body': ['Inter', 'ui-sans-serif', 'sans-serif'],
        'cyber': ['Inter', 'ui-sans-serif', 'sans-serif'],
        'data': ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        'xl2': '1.25rem',
      },
      boxShadow: {
        glass: '0 1px 0 0 rgba(255,255,255,0.04) inset, 0 20px 60px -20px rgba(0,0,0,0.6)',
        'glow-gold': '0 0 40px -8px rgba(201,169,110,0.35)',
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.16,1,0.3,1) both',
        'pulse-soft': 'pulse-soft 2.6s ease-in-out infinite',
        'drift': 'drift 18s ease-in-out infinite',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: 0, transform: 'translateY(10px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: 0.55 },
          '50%': { opacity: 1 },
        },
        'drift': {
          '0%, 100%': { transform: 'translate(0, 0)' },
          '50%': { transform: 'translate(2%, -2%)' },
        },
      },
    },
  },
  plugins: [],
};
