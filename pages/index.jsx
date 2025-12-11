import dynamic from 'next/dynamic';

console.log('🟢 [pages/index.jsx] Cargando HomePage...');

// Cargar HomePage dinámicamente sin SSR para evitar problemas de hidratación
const HomePage = dynamic(
  () => import('../src/features/home/view/pages/HomePage'),
  { 
    ssr: false,
    loading: () => (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
        color: '#d4af37',
        fontSize: '1.8rem',
        fontFamily: 'system-ui',
        fontWeight: '600'
      }}>
        🏬 Cargando Centro Comercial Paseo del Comercio...
      </div>
    )
  }
);

export default function Home() {
  console.log('🟢 [Home] Renderizando HomePage...');
  return <HomePage />;
}
