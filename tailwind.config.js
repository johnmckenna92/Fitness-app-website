/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: 'rgb(var(--bg-canvas) / <alpha-value>)',
        surface: 'rgb(var(--bg-surface) / <alpha-value>)',
        'surface-subtle': 'rgb(var(--bg-surface-subtle) / <alpha-value>)',
        hairline: 'rgb(var(--border-hairline) / <alpha-value>)',
        strong: 'rgb(var(--border-strong) / <alpha-value>)',
        ink: 'rgb(var(--text-ink) / <alpha-value>)',
        'ink-secondary': 'rgb(var(--text-ink-secondary) / <alpha-value>)',
        'ink-muted': 'rgb(var(--text-ink-muted) / <alpha-value>)',
        accent: 'rgb(var(--accent-primary) / <alpha-value>)',
        'accent-hover': 'rgb(var(--accent-hover) / <alpha-value>)',
        'accent-text': 'rgb(var(--accent-text) / <alpha-value>)',
        'on-accent': 'rgb(var(--on-accent) / <alpha-value>)',
        'accent-soft': 'rgb(var(--accent-primary) / var(--accent-soft-alpha))',
        'accent-border': 'rgb(var(--accent-primary) / var(--accent-border-alpha))',
        input: 'rgb(var(--input-bg) / <alpha-value>)',
        'input-border': 'rgb(var(--input-border) / <alpha-value>)',
        brand: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
          950: '#022c22',
        },
        zinc: {
          850: '#1f1f23',
          925: '#131316',
          950: '#09090b',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}


