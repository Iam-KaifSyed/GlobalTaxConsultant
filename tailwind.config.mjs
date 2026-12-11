/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,ts,tsx,md,mdx}'],
  theme: {
    extend: {
      colors: {
        midnight: '#07111F',
        'royal-navy': '#10243E',
        champagne: '#C9A66B',
        ivory: '#F7F5EF',
        'slate-grey': '#64748B',
        'dark-gold-text': '#79551F',
        ink: '#152338',
        'muted-light': '#A9B8C9',
        'muted-dark': '#536477',
        'light-border': '#DDE3E9',
        'dark-border': '#26394E',
      },
      fontFamily: {
        display: ['Manrope', 'ui-sans-system', 'system-ui', 'sans-serif'],
        body: ['Inter', 'ui-sans-system', 'system-ui', 'sans-serif'],
      },
      screens: {
        xs: '320px',
        sm: '480px',
        md: '768px',
        lg: '1024px',
        xl: '1440px',
      },
      borderRadius: {
        DEFAULT: '8px',
        lg: '12px',
        xl: '16px',
        '2xl': '20px',
      },
      boxShadow: {
        subtle: '0 4px 6px -1px rgba(7,17,31,.10), 0 2px 4px -1px rgba(7,17,31,.06)',
        medium: '0 10px 15px -3px rgba(7,17,31,.12), 0 4px 6px -1px rgba(7,17,31,.07)',
        large: '0 20px 25px -5px rgba(7,17,31,.16), 0 10px 10px -5px rgba(7,17,31,.08)',
      },
    },
  },
  plugins: [],
};
