/** @type {import('tailwindcss').Config} */

// Palette de marque : bleu encre, sobre et professionnel.
// Les anciennes teintes violet/purple codées en dur dans les pages
// sont redirigées vers cette palette pour garder un rendu cohérent.
const brand = {
  50: '#f2f5fa',
  100: '#e1e8f3',
  200: '#c6d3e8',
  300: '#9db3d6',
  400: '#6d8cbf',
  500: '#4b6ca8',
  600: '#38558e',
  700: '#2d4474',
  800: '#273a60',
  900: '#233250',
  950: '#162034',
}

module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      colors: {
        brand,
        violet: brand,
        purple: brand,
      },
      boxShadow: {
        soft: '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 16px rgba(15, 23, 42, 0.06)',
      },
    },
  },
  plugins: [require('daisyui')],
  daisyui: {
    themes: [
      {
        cvdiali: {
          primary: brand[700],
          'primary-content': '#ffffff',
          secondary: '#0f172a',
          'secondary-content': '#ffffff',
          accent: brand[500],
          'accent-content': '#ffffff',
          neutral: '#1e293b',
          'neutral-content': '#f8fafc',
          'base-100': '#ffffff',
          'base-200': '#f7f8fa',
          'base-300': '#e5e7eb',
          'base-content': '#0f172a',
          info: '#2563eb',
          success: '#15803d',
          warning: '#b45309',
          error: '#b91c1c',
          '--rounded-box': '0.75rem',
          '--rounded-btn': '0.5rem',
          '--rounded-badge': '9999px',
          '--animation-btn': '0.15s',
          '--btn-focus-scale': '1',
          '--border-btn': '1px',
        },
      },
      // Thèmes proposés pour la mise en couleur des CV (sélecteur du builder)
      'light', 'dark', 'cupcake', 'bumblebee', 'emerald', 'corporate', 'synthwave',
      'retro', 'cyberpunk', 'valentine', 'halloween', 'garden', 'forest', 'aqua',
      'lofi', 'pastel', 'fantasy', 'wireframe', 'black', 'luxury', 'dracula', 'cmyk',
      'autumn', 'business', 'acid', 'lemonade', 'night', 'coffee', 'winter', 'dim',
      'nord', 'sunset',
    ],
  },
}
