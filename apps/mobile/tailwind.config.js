module.exports = {
  darkMode: 'class',
  presets: [require('nativewind/preset')],
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        dough: '#FDF5E6',
        surface: '#FFF9EF',
        oven: '#B22222',
        ink: '#111111',
      },
    },
  },
  plugins: [],
};
