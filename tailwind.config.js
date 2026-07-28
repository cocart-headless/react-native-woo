/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  // 'class' (not Tailwind's default 'media') so NativeWind drives dark mode
  // itself via StyleSheet flags instead of calling Appearance.setColorScheme
  // on web, which throws when the platform's scheme is OS-controlled.
  darkMode: 'class',
  theme: {
    extend: {},
  },
  plugins: [],
};
