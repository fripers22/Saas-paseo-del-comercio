import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';

// Cargar CategoryPage solo en el cliente para evitar problemas de SSR
const CategoryPage = dynamic(
  () => import('../../src/features/category/view/pages/CategoryPage'),
  { 
    ssr: false,
    loading: () => (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f5f5f5',
        fontSize: '1.5rem'
      }}>
        Cargando plazoleta...
      </div>
    )
  }
);

export default function Plazoleta() {
  const router = useRouter();
  const { plazoletaId } = router.query;

  if (!plazoletaId) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        Cargando...
      </div>
    );
  }

  // Pasar plazoletaId como prop categoryName para compatibilidad con CategoryPage
  return <CategoryPage categoryName={plazoletaId} />;
}
