/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'text-red-500': '#FF0000',
        'text-dark-500': '#0f0f0f',
        'text-gray-500': '#212121',
        'text-light-gray': '#303030',
      },
      fontFamily: {
        'gaint-stream': ['Roboto', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
