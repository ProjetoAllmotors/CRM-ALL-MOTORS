/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['selector', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#ECEEFF',
          100: '#D9DDFF',
          500: 'var(--pri)',
          600: 'var(--pri)',
          700: '#222FC0',
          900: '#1D2AA8',
        },
        bg: 'var(--bg)',
        bad: 'var(--bad)',
        card: 'var(--card)',
        accent: 'var(--acc)',
        danger: 'var(--bad)',
        graphite: 'var(--card)',
        surface: 'var(--bg)',
        canvas: 'var(--bg)',
        elevated: 'var(--card)',
        raised: 'var(--soft)',
        soft: 'var(--soft)',
        ink: 'var(--ink)',
        mute: 'var(--mute)',
        pri: 'var(--pri)',
        line: 'var(--line)',
        muted: 'var(--mute)',
        border: 'var(--line)',
        sidebar: 'var(--side)',
        success: 'var(--ok)',
        ok: 'var(--ok)',
        warning: 'var(--warn)',
        warn: 'var(--warn)',
      },
      borderRadius: {
        card: '18px',
        xl: '18px',
      },
      fontFamily: {
        sans: ['Red Hat Text', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        heading: ['Red Hat Display', 'Red Hat Text', 'ui-sans-serif', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgb(20 22 58 / 0.06), 0 6px 20px rgb(20 22 58 / 0.06)',
      },
    },
  },
  plugins: [],
}
