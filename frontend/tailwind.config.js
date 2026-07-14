/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Keep brand for backwards compat (maps to purple)
        brand: {
          50:  '#faf5ff',
          100: '#f3e8ff',
          200: '#e9d5ff',
          300: '#d8b4fe',
          400: '#c084fc',
          500: '#A855F7',
          600: '#9333EA',
          700: '#7e22ce',
          800: '#6b21a8',
          900: '#581c87',
        },
        // Purple accent
        purple: {
          DEFAULT: '#A855F7',
          light:   '#c084fc',
          dark:    '#7e22ce',
          muted:   '#581c87',
        },
        // Success/healthy green
        emerald: {
          DEFAULT: '#3E8E7E',
          400:     '#4dab99',
          500:     '#3E8E7E',
          600:     '#336f64',
        },
        // Warning/risk copper
        copper: {
          DEFAULT: '#C97B4A',
          400:     '#e09268',
          500:     '#C97B4A',
          600:     '#a86238',
        },
        // Surface colors for dark theme
        surface: {
          50:  '#f2f1ed',
          100: '#e8e6e0',
          800: '#1e2028',
          850: '#181A21',
          900: '#131520',
          950: '#0E0F13',
        },
        // Text
        ink: {
          primary:   '#F2F1ED',
          secondary: '#8B8D96',
          tertiary:  '#5a5c66',
        },
        // Border
        edge: {
          DEFAULT: '#262832',
          light:   '#32343f',
          dark:    '#1a1c24',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'fade-in':       'fadeIn 0.25s ease-out',
        'slide-up':      'slideUp 0.25s ease-out',
        'slide-in-right':'slideInRight 0.25s ease-out',
        'pulse-slow':    'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer':       'shimmer 1.8s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%':   { opacity: '0', transform: 'translateX(10px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'glow-purple':'0 0 20px rgba(168, 85, 247, 0.2)',
        'glow-green': '0 0 20px rgba(62, 142, 126, 0.2)',
        'glow-red':   '0 0 20px rgba(201, 123, 74, 0.2)',
        'card':       '0 2px 16px rgba(0, 0, 0, 0.4)',
        'card-hover': '0 4px 32px rgba(0, 0, 0, 0.5)',
        // Keep old name for backwards compat
        'glow-brand': '0 0 20px rgba(168, 85, 247, 0.2)',
      },
      borderRadius: {
        'card': '10px',
      },
    },
  },
  plugins: [],
}
