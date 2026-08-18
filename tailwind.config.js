/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        kanit: ['var(--font-kanit)', 'sans-serif'],
      },
      colors: {
        ink: '#1C2B44',
        slate: '#55617A',
        paper: '#F4F2ED',
        card: '#FFFFFF',
        line: '#DBD6C9',
        gold: '#B8862E',
        goldsoft: '#F1E4C7',
        sage: '#4B7A63',
        sagesoft: '#E6EFE9',
        rust: '#A8543A',
      },
      borderRadius: {
        xl2: '14px',
      },
    },
  },
  plugins: [],
};
