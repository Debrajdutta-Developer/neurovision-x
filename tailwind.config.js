/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#060709',
          panel: 'rgba(13, 16, 21, 0.85)',
          'panel-solid': '#0d1015',
          element: '#161a22',
          'element-hover': '#1e2430',
          cyan: '#00f0ff',
          magenta: '#ff0055',
          green: '#00ff66',
          amber: '#ffb800',
          purple: '#bd00ff',
        }
      },
      fontFamily: {
        mono: ['"Share Tech Mono"', 'monospace'],
        sans: ['"Outfit"', 'sans-serif'],
      },
      boxShadow: {
        'glow-cyan': '0 0 15px rgba(0, 240, 255, 0.35)',
        'glow-magenta': '0 0 15px rgba(255, 0, 85, 0.35)',
        'glow-green': '0 0 15px rgba(0, 255, 102, 0.35)',
        'glow-purple': '0 0 15px rgba(189, 0, 255, 0.35)',
      }
    },
  },
  plugins: [],
}
