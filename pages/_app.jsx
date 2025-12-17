// Importar todos los estilos globales aquí (requerido por Next.js)
import '../styles/globals.css';
import '../src/index.css';
import { ClerkProvider } from "@clerk/nextjs";


// Estilos de componentes Home
import '../src/features/home/view/pages/HomePage.css';
import '../src/features/home/view/components/FacadeFullScreenHome/FacadeFullScreen.css';
import '../src/features/home/view/components/ModalsHome/WelcomeSplashModal.css';
import '../src/features/home/view/components/PlazaCard/PlazaCard.css';
import '../src/features/home/view/components/PlazaGrid/PlazaGrid.css';

// Estilos de Auth (Login/Registro)
import '../src/features/auth/view/pages/LoginPage.css';

// Estilos de Category
import '../src/features/category/view/pages/CategoryPage.css';
import '../src/features/category/view/components/CategoryHeader/CategoryHeader.css';
import '../src/features/category/view/components/CategoryNavigation/CategoryNavigation.css';
// StoresCatalog y StoreShowcase ahora usan CSS Modules (no importar aquí)
import '../src/features/category/view/components/StoreCard/StoreCard.css';
import '../src/features/category/view/components/ProductsSlider/ProductsSlider.css';
import '../src/features/category/view/components/ProductsGrid/ProductsGrid.css';
import '../src/features/category/view/components/ProductCard/ProductCard.css';
import '../src/features/category/view/components/StarRating/StarRating.css';

// Estilos de Store
import '../src/features/store/view/pages/StorePage.css';
import '../src/features/store/view/pages/CreateStorePage.css';
import '../src/features/store/view/components/ProductModal/ProductModal.css';
import '../src/features/store/view/components/StoreStand/StoreStand.css';
import '../src/features/store/view/components/StoreProducts/StoreProducts.css';

// Estilos de Dashboard (store/view/components) - INTEGRACIÓN COMPLETA
import '../src/store/view/components/SidebarDashboard.css';
import '../src/store/view/components/ProfileImageUploader.css';
import '../src/store/view/components/Dashboard.css';
import '../src/store/view/components/DashboardStats.css';
import '../src/store/view/components/DashboardSubscription.css';
import '../src/store/view/components/DashboardProductModal.css';
import '../src/store/view/components/AddProductButton.css';
import '../src/store/view/components/ProductActions.css';
// Nuevos componentes profesionales
import '../src/store/view/components/dashboard/ThemeToggle/ThemeToggle.css';
import '../src/store/view/components/dashboard/DashboardHeader/DashboardHeader.css';
import '../src/store/view/components/dashboard/CategoryFilter/CategoryFilter.css';
// 🎯 NUEVO: Header responsivo del dashboard  
import '../src/store/view/components/DashboardResponsiveHeader.css';

// 🔥 NUEVO: Estilos de CreateProduct - IMPORTARLOS AQUÍ
import '../src/features/store/view/pages/CreateProductPage.css';

// Estilos de Dashboard - Productos y Paginación
import '../src/store/view/components/DashboardProducts.css';
import '../src/shared/styles/Pagination.css';

// 🆕 ESTILOS DE PRODUCTS MODAL (NUEVO FEATURE)
import '../src/features/products/view/components/ProductDetailModal/ProductDetailModal.css';
import '../src/features/products/view/components/ProductGallery/ProductGallery.css';
import '../src/features/products/view/components/ProductInfo/ProductInfo.css';
import '../src/features/products/view/components/ProductActions/ProductActions.css';
import '../src/features/products/view/components/ProductGallery/ProductGallery.css';
import '../src/features/products/view/components/ProductInfo/ProductInfo.css';
import '../src/features/products/view/components/ProductActions/ProductActions.css';

// Estilos compartidos
import '../src/shared/components/Footer/Footer.css';
import '../src/shared/components/Modal/Modal.css';
import '../src/shared/components/Header/Header.css';
import '../src/shared/components/Header/CategoryDropdown/CategoryDropdown.css';

// Importar ThemeProvider
import { ThemeProvider } from '../src/shared/context/ThemeContext';

// 🔍 LOGS DE DIAGNÓSTICO
console.log('🟢 [_app.jsx] Aplicación iniciada');
console.log('✅ [_app.jsx] CSS globales cargados');

function MyApp({ Component, pageProps }) {
  console.log('🟢 [MyApp] Renderizando componente:', Component.name || 'Anónimo');
  console.log('🟢 [MyApp] Props recibidas:', Object.keys(pageProps));
  
  // Capturar errores de renderizado
  if (typeof window !== 'undefined') {
    window.addEventListener('error', (event) => {
      console.error('❌ [Error Global]:', event.error?.message || event.message);
      console.error('📍 Stack:', event.error?.stack);
    });
    
    window.addEventListener('unhandledrejection', (event) => {
      console.error('❌ [Promise Rejection]:', event.reason);
    });
  }
  
return (
  <ClerkProvider {...pageProps}>
    <ThemeProvider>
      <Component {...pageProps} />
    </ThemeProvider>
  </ClerkProvider>
);

}

export default MyApp;
