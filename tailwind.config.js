/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
      "./app/**/*.{js,ts,jsx,tsx}", 
      "./components/**/*.{js,ts,jsx,tsx}"
    ],
    theme: {
      extend: {
        fontFamily: {
          sans: ['Inter', 'sans-serif'],      // Texte normal
          heading: ['Poppins', 'sans-serif'], // Titres
        },
        colors: {
          cyan: {
            400: '#00FFFF',
            600: '#00B8B8',
          },
        },
      },
    },
    plugins: [],
  }
  