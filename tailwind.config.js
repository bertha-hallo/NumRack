/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: 'rgb(var(--c-paper) / <alpha-value>)',
        'paper-raised': 'rgb(var(--c-raised) / <alpha-value>)',
        graph: 'rgb(var(--c-graph) / <alpha-value>)',
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        'ink-soft': 'rgb(var(--c-ink-soft) / <alpha-value>)',
        leaf: 'rgb(var(--c-leaf) / <alpha-value>)',
        'leaf-deep': 'rgb(var(--c-leaf-deep) / <alpha-value>)',
        'on-leaf': 'rgb(var(--c-on-leaf) / <alpha-value>)',
        lemon: 'rgb(var(--c-lemon) / <alpha-value>)',
        'lemon-wash': 'rgb(var(--c-lemon) / var(--lemon-wash-a))',
        coral: 'rgb(var(--c-coral) / <alpha-value>)',
        'coral-wash': 'rgb(var(--c-coral-wash) / <alpha-value>)',
        sky: 'rgb(var(--c-sky) / <alpha-value>)',
      },
      fontFamily: {
        display: ['Bricolage Grotesque', 'Atkinson Hyperlegible Next', 'system-ui', 'sans-serif'],
        body: ['Atkinson Hyperlegible Next', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'xs': ['12px', { lineHeight: '1.5' }],
        'sm': ['14px', { lineHeight: '1.5' }],
        'base': ['16px', { lineHeight: '1.6' }],
        'lg': ['20px', { lineHeight: '1.5' }],
        'xl': ['25px', { lineHeight: '1.3' }],
        '2xl': ['31px', { lineHeight: '1.08' }],
        '3xl': ['39px', { lineHeight: '1.05' }],
        '4xl': ['49px', { lineHeight: '1.02' }],
      },
      maxWidth: {
        'content': '1120px',
        'reading': '720px',
      },
      spacing: {
        'rail': '248px',
      },
    },
  },
  plugins: [],
}
