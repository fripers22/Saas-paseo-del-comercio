import dynamic from 'next/dynamic';

// Cargar RegisterPage solo en el cliente para evitar problemas de SSR
const RegisterPage = dynamic(
  () => import('../src/features/auth/view/pages/RegisterPage'),
  { 
    ssr: false,
    loading: () => (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#000000',
        color: '#ffffff',
        fontSize: '1.5rem'
      }}>
        Cargando...
      </div>
    )
  }
);

export default function Registro() {
  return <RegisterPage />;
}
