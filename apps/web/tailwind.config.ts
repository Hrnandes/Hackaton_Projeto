import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}', '../../packages/ui/src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        dough: '#FDF5E6',
        surface: '#FFF9EF',
        oven: '#B22222',
        freezer: '#F7E2DE',
        ink: '#111111',
      },
      boxShadow: {
        soft: '0 24px 80px rgba(17, 17, 17, 0.12)',
      },
    },
  },
  plugins: [],
};

export default config;
