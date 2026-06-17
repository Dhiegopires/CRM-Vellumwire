/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        crm: {
          bg:          '#080A0F',
          surface:     '#0D0F17',
          card:        '#131620',
          elevated:    '#181C28',
          hover:       '#1F2435',
          border:      '#1A1E2E',
          'border-alt':'#252A3D',
          gold:        '#C4952A',
          'gold-light':'#E8B84B',
          'gold-dim':  'rgba(196,149,42,0.08)',
          text:        '#E6E9F2',
          'text-2':    '#8B93AA',
          'text-3':    '#4E566B',
          green:       '#22C55E',
          'green-dim': 'rgba(34,197,94,0.1)',
          red:         '#EF4444',
          'red-dim':   'rgba(239,68,68,0.1)',
          blue:        '#6366F1',
          'blue-dim':  'rgba(99,102,241,0.1)',
          amber:       '#F59E0B',
          'amber-dim': 'rgba(245,158,11,0.1)',
          purple:      '#A855F7',
          'purple-dim':'rgba(168,85,247,0.1)',
        },
      },
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body:    ['"Plus Jakarta Sans"', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(16px) scale(0.97)' },
          to:   { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        overlayIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
      },
      animation: {
        'fade-in':   'fadeIn 0.25s ease-out forwards',
        'slide-up':  'slideUp 0.3s cubic-bezier(0.16,1,0.3,1) forwards',
        'overlay-in':'overlayIn 0.2s ease-out forwards',
      },
    },
  },
  plugins: [],
}
