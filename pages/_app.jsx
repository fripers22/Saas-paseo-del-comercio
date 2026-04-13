// Importar todos los estilos globales aquí (requerido por Next.js).
import "../styles/globals.css";
import "../styles/theme-variables.css";
import "../src/index.css";
import "../src/shared/styles/design-system.css"; // GTK Design System
import "../src/shared/styles/Pagination.css";
import "../styles/form-styles-global.css";
import "../styles/guide-system-global.css";
import { ClerkProvider } from "@clerk/nextjs";
import { PlazoletasProvider } from "../src/shared/context/PlazoletasContext";
import { ContactosEmpresaProvider } from "../src/shared/context/ContactosEmpresaContext";
import { RedesSocialesProvider } from "../src/shared/context/RedesSocialesContext";
import { esES } from "@clerk/localizations";

// Estilos de componentes Home
import "../src/features/home/view/pages/HomePage.css";
import "../src/features/home/view/components/FacadeFullScreenHome/FacadeFullScreen.css";
import "../src/features/home/view/components/ModalsHome/WelcomeSplashModal.css";
import "../src/features/home/view/components/PlazaCard/PlazaCard.css";
import "../src/features/home/view/components/PlazaGrid/PlazaGrid.css";

// Estilos de Auth (Login/Registro)
import "../src/features/auth/view/pages/LoginPage.css";
import "../src/features/auth/view/pages/RegisterPage.css";

// Estilos de Category
import "../src/features/category/view/pages/CategoryPage.css";
import "../src/features/category/view/pages/CategoryScrollbar.css"; // 🔧 Scrollbar para móvil
import "../src/features/category/view/components/CategoryHeader/CategoryHeader.css";
// StoresCatalog y StoreShowcase ahora usan CSS Modules (no importar aquí)
import "../src/features/category/view/components/StoreCard/StoreCard.css";
import "../src/features/category/view/components/ProductsSlider/ProductsSlider.css";
import "../src/features/category/view/components/ProductsGrid/ProductsGrid.css";
import "../src/features/category/view/components/ProductCard/ProductCard.css";
import "../src/features/category/view/components/StarRating/StarRating.css";

// Estilos de Store
import "../src/features/store/view/pages/StorePage.css";
import "../src/features/store/view/pages/CreateStorePage.css";
// ProductModal ahora usa CSS Module (no importar aquí)
import "../src/features/store/view/pages/components/StoreStand/StoreStand.css";
import "../src/features/store/view/pages/components/StoreProducts/StoreProducts.css";

// Estilos de Dashboard (store/view/components) - INTEGRACIÓN COMPLETA
import "../src/store/view/components/SidebarDashboard.css";
import "../src/store/view/components/ProfileImageUploader.css";
import "../src/store/view/components/Dashboard.css";
import "../src/store/view/components/DashboardStats.css";
import "../src/store/view/components/DashboardSubscription.css";
import "../src/store/view/components/DashboardProductModal.css";
import "../src/store/view/components/AddProductButton.css";
import "../src/store/view/components/ProductActions.css";
import "../src/store/view/components/BottomNavigation.css"; // Bottom Navigation Mobile
// Nuevos componentes profesionales
import "../src/store/view/components/dashboard/ThemeToggle/ThemeToggle.css";
import "../src/store/view/components/dashboard/DashboardHeader/DashboardHeader.css";
import "../src/store/view/components/dashboard/CategoryFilter/CategoryFilter.css";
// 🎯 NUEVO: Header responsivo del dashboard
import "../src/store/view/components/DashboardResponsiveHeader.css";
import "../src/features/organization/view/pages/OrganizationPage.module.css";
// 🔥 NUEVO: Estilos de CreateProduct - IMPORTARLOS AQUÍ
import "../src/features/store/view/pages/CreateProductPage.module.css";

// Estilos de Dashboard - Productos y Paginación
import "../src/store/view/components/DashboardProducts.css";
import "../src/shared/styles/Pagination.css";

// 🆕 Modal de Crear Producto
import "../src/store/view/components/CreateProductModal.css";

// 🆕 ESTILOS DE PRODUCTS MODAL (NUEVO FEATURE)
import "../src/features/products/view/components/ProductDetailModal/ProductDetailModal.css";
import "../src/features/products/view/components/ProductGallery/ProductGallery.css";
import "../src/features/products/view/components/ProductInfo/ProductInfo.css";

// Estilos compartidos
import "../src/shared/components/Footer/Footer.css";
import "../src/shared/components/Modal/Modal.css";
import "../src/shared/components/Header/Header.css";
import "../src/shared/components/Header/CategoryDropdown/CategoryDropdown.css";
import "../src/shared/components/Header/header-desktop-stability.css";

// Importar ThemeProvider
import { ThemeProvider } from "../src/shared/context/ThemeContext";

// Importar UserSyncProvider para sincronización automática con Clerk
import { UserSyncProvider } from "../src/shared/hooks/auth/UserSyncProvider.contract";

// Importar ToastProvider para notificaciones
import { ToastProvider } from "../src/shared/components/Toast";

// Importar LoadingTransition
import LoadingTransition from "../src/features/shared/components/LoadingTransition";

// Importar hooks necesarios
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useTheme } from "../src/shared/context/ThemeContext";
import Head from "next/head";

// Importar manejador de errores seguro para Clerk
import { installSafeClerkInterceptor } from "../src/shared/utils/clerk-error-handler-safe";

// Componente wrapper para envolver la app dentro del ThemeProvider
function AppContent({ Component, pageProps }) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { isDark } = useTheme();
  const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://paseodelcomercio.com").replace(/\/$/, "");
  const cleanPath = (router.asPath || "/").split("?")[0];
  const canonicalUrl = cleanPath === "/" ? siteUrl : `${siteUrl}${cleanPath}`;

  useEffect(() => {
    const handleStart = () => setIsLoading(true);
    const handleComplete = () => setIsLoading(false);

    router.events.on("routeChangeStart", handleStart);
    router.events.on("routeChangeComplete", handleComplete);
    router.events.on("routeChangeError", handleComplete);

    return () => {
      router.events.off("routeChangeStart", handleStart);
      router.events.off("routeChangeComplete", handleComplete);
      router.events.off("routeChangeError", handleComplete);
    };
  }, [router.events]);

  return (
    <>
      <Head>
        <title>Paseo del Comercio</title>
        <meta name="description" content="Centro comercial virtual 24/7 que conecta clientes con productos y tiendas en Santander." />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Paseo del Comercio" />
        <meta property="og:title" content="Paseo del Comercio" />
        <meta property="og:description" content="Centro comercial virtual 24/7 que conecta clientes con productos y tiendas en Santander." />
        <meta property="og:url" content={canonicalUrl} />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="canonical" href={canonicalUrl} />
      </Head>
      <LoadingTransition isVisible={isLoading} isDark={isDark} />
      <Component {...pageProps} />
    </>
  );
}

function MyApp({ Component, pageProps }) {
  // Instalar interceptor seguro para Clerk
  useEffect(() => {
    if (typeof window !== "undefined") {
      // Instalar interceptor seguro que solo maneja URLs específicas de Clerk
      // y no interfiere con APIs locales
      try {
        installSafeClerkInterceptor();
      } catch (error) {
        console.warn("No se pudo instalar interceptor seguro de Clerk:", error);
        // No bloquear la aplicación si falla
      }
    }
  }, []);

  return (
    <ClerkProvider
      localization={esES}
      publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
      afterSignOutUrl="/"
      {...pageProps}
    >
      <UserSyncProvider>
        <PlazoletasProvider>
          <ContactosEmpresaProvider>
            <RedesSocialesProvider>
              <ThemeProvider>
                <ToastProvider>
                  <AppContent Component={Component} pageProps={pageProps} />
                </ToastProvider>
              </ThemeProvider>
            </RedesSocialesProvider>
          </ContactosEmpresaProvider>
        </PlazoletasProvider>
      </UserSyncProvider>
    </ClerkProvider>
  );
}

export default MyApp;
