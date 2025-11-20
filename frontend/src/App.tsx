import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProveedorAuth } from './contexts/AuthContext';
import { ProveedorContextoFiltros } from './contexts/FiltersContext';
import { ToastContainer } from './components/ui/Toast';
import ProtectedRoute from './components/ProtectedRoute';
import OnboardingGuard from './components/OnboardingGuard';
import Encabezado from './components/design/Header';
import BarraFiltros from './components/design/FilterBar';
import ElementosDestacados from './components/sections/FeaturedItems';
import CategoriaSeccion from './components/sections/CategorySection';
import { AuthPage } from './pages/AuthPage';
import OnboardingWizard from './components/OnboardingWizard';
import Dashboard from './pages/Dashboard';
import StorePublicView from './pages/StorePublicView';
import ProductPublicView from './pages/ProductPublicView';
import { useNavigate } from 'react-router-dom';
import { useSessionKeepAlive } from './hooks/useSessionKeepAlive';
import Estadisticas from './pages/Estadisticas';

function LandingPage() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#feffda' }}>
      <Encabezado />
      <main className="w-full">
        <BarraFiltros />
        <ElementosDestacados />
        <CategoriaSeccion />
      </main>
    </div>
  );
}

function OnboardingPage() {
  const navigate = useNavigate();
  return <OnboardingWizard onComplete={() => navigate('/')} />;
}

// Componente interno que usa el hook dentro del contexto de autenticación
function AppContent() {
  // Mantener la sesión activa mientras el usuario esté usando la app
  useSessionKeepAlive();
  
  return (
    <ProveedorContextoFiltros>
      <ToastContainer />
<Routes>
  <Route path="/" element={<LandingPage />} />
  <Route path="/auth" element={<AuthPage />} />
  <Route path="/onboarding" element={<ProtectedRoute><OnboardingGuard requireComplete={false}><OnboardingPage /></OnboardingGuard></ProtectedRoute>} />
  <Route path="/dashboard" element={<ProtectedRoute><OnboardingGuard><Dashboard /></OnboardingGuard></ProtectedRoute>} />

  <Route path="/estadisticas" element={<Estadisticas />} />
  <Route path="/tienda/:slug" element={<StorePublicView />} />
  <Route path="/producto/:id" element={<ProductPublicView />} />
  <Route path="*" element={<Navigate to="/" replace />} />
</Routes>
    </ProveedorContextoFiltros>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ProveedorAuth>
        <AppContent />
      </ProveedorAuth>
    </BrowserRouter>
  );
}

export default App;
