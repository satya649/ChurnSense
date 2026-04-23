module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#667eea",
        secondary: "#764ba2",
        success: "#26a69a",
        warning: "#ff9800",
        danger: "#ef553b",
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(45deg, #667eea 0%, #764ba2 100%)',
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms')
  ],
}
