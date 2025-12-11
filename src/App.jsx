import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './shared/context/ThemeContext';

import HomePage from './features/home/view/pages/HomePage';
import CategoryPage from './features/category/view/pages/CategoryPage';
import StorePage from './features/store/view/pages/StorePage';

// Auth
import LoginPage from './features/auth/view/pages/LoginPage';
import RegisterPage from './features/auth/view/pages/RegisterPage';

// Gestión de tienda
import CreateStorePage from './features/store/view/pages/CreateStorePage';

// Dashboard
import SellerDashboard from './store/view/pages/SellerDashboard';
import DashboardHomePage from './store/view/pages/DashboardHomePageOptimized';
import DashboardStatsPage from './store/view/pages/DashboardStatsPage';
import DashboardCategoriesPage from './store/view/pages/DashboardCategoriesPage';
import DashboardProductsPage from './store/view/pages/DashboardProductsPage';
import DashboardLinksPage from './store/view/pages/DashboardLinksPage';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <div style={{ margin: 0, padding: 0 }}>
          <Routes>

          {/* Home */}
          <Route path="/" element={<HomePage />} />
          <Route path="/home" element={<HomePage />} />

          {/* Autenticación */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/registro" element={<RegisterPage />} />

          {/* Categorías y tiendas */}
          <Route path="/category/:categoryId" element={<CategoryPage />} />
          <Route path="/store/:storeId" element={<StorePage />} />
          <Route path="/tienda/:storeId" element={<StorePage />} />

          {/* Crear tienda */}
          <Route path="/crear-tienda" element={<CreateStorePage />} />

          {/* Dashboard del vendedor */}
          <Route path="/dashboard" element={<SellerDashboard />}>
            <Route index element={<DashboardHomePage />} />
            <Route path="estadisticas" element={<DashboardStatsPage />} />
            <Route path="categorias" element={<DashboardCategoriesPage />} />
            <Route path="productos" element={<DashboardProductsPage />} />
            <Route path="enlaces" element={<DashboardLinksPage />} />
          </Route>

        </Routes>
      </div>
    </Router>
    </ThemeProvider>
  );
}

export default App;
