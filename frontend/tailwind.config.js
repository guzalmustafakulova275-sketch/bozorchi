/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./*.html", "./js/**/*.js"],
  theme: {
    extend: {
      colors: {
        primary: '#6366F1',
        secondary: '#8B5CF6',
        accent: '#3B82F6',
        background: '#0B0F19',
        sidebar: '#111827',
        card: '#111827',
        border: '#1F2937',
        textMain: '#F9FAFB',
        textMuted: '#9CA3AF',
        success: '#10B981',
        danger: '#EF4444',
        warning: '#F59E0B',
        info: '#3B82F6'
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        outfit: ['Outfit', 'sans-serif']
      },
      boxShadow: {
        'glass': '0 20px 40px -10px rgba(0, 0, 0, 0.5)',
        'premium': '0 10px 30px -10px rgba(168, 85, 247, 0.15)'
      },
      borderRadius: {
        'xl': '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
      }
    },
  },
  plugins: [],
}
