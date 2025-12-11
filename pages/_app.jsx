import { ThemeProvider } from '../src/shared/context/ThemeContext';
import '../styles/globals.css';

// Importar todos los estilos de componentes
import '../src/shared/components/LazyComponents.css';
import '../src/shared/components/Header/Header.css';
import '../src/shared/components/Header/CategoryDropdown/CategoryDropdown.css';
import '../src/shared/components/Footer/Footer.css';
import '../src/shared/components/Modal/Modal.css';
import '../src/features/home/view/pages/HomePage.css';
import '../src/features/home/view/components/PlazaGrid/PlazaGrid.css';
import '../src/features/home/view/components/PlazaCard/PlazaCard.css';
import '../src/features/home/view/components/FacadeFullScreenHome/FacadeFullScreen.css';
import '../src/features/home/view/components/ModalsHome/WelcomeSplashModal.css';
import '../src/features/home/view/components/ModalsHome/MiniInfoCard.css';
import '../src/features/home/view/components/MobilePlazaSwitcher/MobilePlazaSwitcher.css';
import '../src/features/home/view/components/SearchHome/SearchBar.css';
import '../src/features/home/view/components/SearchHome/SearchResultsModal.css';
import '../src/features/home/view/components/ButtonsHome/AttentionButton.css';
import '../src/features/home/view/components/ButtonsHome/PlanosModal.css';
import '../src/features/home/view/components/ButtonsHome/FloatingPlanosButton.css';
import '../src/features/home/view/components/ButtonsHome/MobileCycleButton/MobileCycleButton.css';
import '../src/features/home/view/components/ButtonsHome/PlanoInteractiveButton/PlanoInteractiveButton.css';
import '../src/features/category/view/pages/CategoryPage.css';
import '../src/features/category/view/components/CategoryHeader/CategoryHeader.css';
import '../src/features/category/view/components/CategoryNavigation/CategoryNavigation.css';
import '../src/features/category/view/components/StoresCatalog/StoresCatalog.css';
import '../src/features/category/view/components/StoreCard/StoreCard.css';
import '../src/features/category/view/components/ProductsGrid/ProductsGrid.css';
import '../src/features/category/view/components/ProductCard/ProductCard.css';
import '../src/features/category/view/components/ProductsSlider/ProductsSlider.css';
import '../src/features/category/view/components/StarRating/StarRating.css';
import '../src/features/store/view/pages/StorePage.css';
import '../src/features/store/view/pages/CreateStorePage.css';
import '../src/features/store/view/components/StoreStand/StoreStand.css';
import '../src/features/store/view/components/StoreProducts/StoreProducts.css';
import '../src/features/store/view/components/ProductModal/ProductModal.css';
import '../src/features/auth/view/pages/LoginPage.css';
import '../src/features/auth/view/pages/RegisterPage.css';
import '../src/store/view/components/Dashboard.css';
import '../src/store/view/components/DashboardHeader.css';
import '../src/store/view/components/DashboardStats.css';
import '../src/store/view/components/DashboardOptimized.css';
import '../src/store/view/components/SidebarDashboard.css';
import '../src/store/view/components/ProfileImageUploader.css';
import '../src/store/view/components/AddProductButton.css';
import '../src/store/view/components/ProductActions.css';
import '../src/store/view/components/dashboard/CategoryFilter/CategoryFilter.css';
import '../src/store/view/components/dashboard/SocialLinks/SocialLinks.css';
import '../src/store/view/components/css/variables.css';
import '../src/store/view/components/css/layout.css';
import '../src/store/view/components/css/products.css';

function MyApp({ Component, pageProps }) {
  return (
    <ThemeProvider>
      <div style={{ margin: 0, padding: 0 }}>
        <Component {...pageProps} />
      </div>
    </ThemeProvider>
  );
}

export default MyApp;
