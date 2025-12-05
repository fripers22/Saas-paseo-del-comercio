import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './features/home/view/pages/HomePage';
import CategoryPage from './features/category/view/pages/CategoryPage';
import StorePage from './features/store/view/pages/StorePage';
import SellerDashboard from './store/view/pages/SellerDashboard'; 
import DashboardHomePage from './store/view/pages/DashboardHomePageOptimized';
import DashboardStatsPage from './store/view/pages/DashboardStatsPage';
import DashboardCategoriesPage from './store/view/pages/DashboardCategoriesPage';
import DashboardProductsPage from './store/view/pages/DashboardProductsPage';
import DashboardLinksPage from './store/view/pages/DashboardLinksPage';

// Rutas de autenticación
import LoginPage from './features/auth/view/pages/LoginPage';
import RegisterPage from './features/auth/view/pages/RegisterPage';

// Rutas de gestión de tienda
import CreateStorePage from './features/store/view/pages/CreateStorePage';

function App() {
  return (
    <Router>
      <div style={{ margin: 0, padding: 0 }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/home" element={<HomePage />} />
          
          {/* Rutas de autenticación */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/registro" element={<RegisterPage />} />
          
          {/* Rutas de categoría y tienda */}
          <Route path="/category/:categoryId" element={<CategoryPage />} />
          <Route path="/store/:storeId" element={<StorePage />} />
          
          {/* Rutas de gestión de tienda */}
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
  )
}

export default App
