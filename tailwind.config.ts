import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}', './data/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        pure: {
          orange: '#ff5a00',
          dark: '#050505',
          panel: '#101217',
          green: '#35f08a',
          amber: '#ffc857',
          red: '#ff5d73',
          blue: '#71b7ff'
        }
      },
      boxShadow: {
        glow: '0 0 40px rgba(255,90,0,.18)',
        greenGlow: '0 0 24px rgba(53,240,138,.15)'
      }
    }
  },
  plugins: []
};
export default config;
