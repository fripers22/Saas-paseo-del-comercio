/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'amarillo-primario': '#FCD34D',      // Fondo general  
        'amarillo-secundario': '#F59E0B',    // Menú superior (más intenso)
        'negro-texto': '#1F2937',            // Texto principal
        'negro-boton': '#111827',            // Botones
        'gris-claro': '#F9FAFB',            // Fondos de tarjetas
        'gris-borde': '#E5E7EB',            // Bordes
      },
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'aparicion': 'fadeIn 0.3s ease-in-out',
        'deslizar-abajo': 'slideDown 0.3s ease-out',
        'elevar': 'lift 0.2s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { height: '0', opacity: '0' },
          '100%': { height: 'auto', opacity: '1' },
        },
        lift: {
          '0%': { transform: 'translateY(0) scale(1)' },
          '100%': { transform: 'translateY(-4px) scale(1.02)' },
        },
      },
      boxShadow: {
        'tarjeta': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        'tarjeta-hover': '0 10px 25px -3px rgba(0, 0, 0, 0.15), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
      },
    },
  },
  plugins: [],
}