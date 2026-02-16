import { useEffect } from 'react';
import { useRouter } from 'next/router';

export default function Productos() {
  const router = useRouter();

  // 🔄 Redirect automático a dashboard con sección productos
  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace('/dashboard?section=productos');
    }, 100);

    return () => clearTimeout(timer);
  }, [router]);

  // Mostrar loading mientras se hace redirect
  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column',
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh',
      fontSize: '18px',
      color: '#6b7280',
      background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)'
    }}>
      <div style={{
        background: 'white',
        padding: '2rem',
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        textAlign: 'center',
        maxWidth: '400px'
      }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📦</div>
        <h2 style={{ margin: '0 0 1rem 0', color: '#374151' }}>Redirigiendo...</h2>
        <p style={{ margin: 0, color: '#6b7280' }}>
          Te llevamos a la gestión de productos del dashboard
        </p>
        <div style={{
          width: '100%',
          height: '4px',
          background: '#e5e7eb',
          borderRadius: '2px',
          marginTop: '1.5rem',
          overflow: 'hidden'
        }}>
          <div style={{
            width: '100%',
            height: '100%',
            background: 'linear-gradient(135deg, #d4af37 0%, #f59e0b 100%)',
            borderRadius: '2px',
            animation: 'loading 1s ease-in-out infinite'
          }}></div>
        </div>
      </div>
      
      <style jsx>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
}
