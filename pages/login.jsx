import dynamic from 'next/dynamic';

// Cargar LoginPage solo en el cliente para evitar problemas de SSR
const LoginPage = dynamic(
  () => import('../src/features/auth/view/pages/LoginPage'),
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

export default function Login() {
  return <LoginPage />;
}
