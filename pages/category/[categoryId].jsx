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
        Cargando categoría...
      </div>
    )
  }
);

export default function Category() {
  const router = useRouter();
  const { categoryId } = router.query;

  if (!categoryId) {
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

  return <CategoryPage />;
}
