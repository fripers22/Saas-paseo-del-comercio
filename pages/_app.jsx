// Importar todos los estilos globales aquí (requerido por Next.js)
import "../styles/globals.css";
import "../styles/theme-variables.css";
import "../src/index.css";
import "../src/shared/styles/Pagination.css";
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
import "../src/features/category/view/components/CategoryHeader/CategoryHeader.css";
// StoresCatalog y StoreShowcase ahora usan CSS Modules (no importar aquí)
import "../src/features/category/view/components/StoreCard/StoreCard.css";
import "../src/features/category/view/components/ProductsSlider/ProductsSlider.css";
import "../src/features/category/view/components/ProductsGrid/ProductsGrid.css";
import "../src/features/category/view/components/ProductCard/ProductCard.css";
import "../src/features/category/view/components/StarRating/StarRating.css";

// Estilos de Store
import "../src/features/store/view/pages/StorePage.css";
import "../src/features/store/view/pages/CreateStorePage.module.css";
import "../src/features/store/view/pages/components/ProductModal/ProductModal.css";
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
// Nuevos componentes profesionales
import "../src/store/view/components/dashboard/ThemeToggle/ThemeToggle.css";
import "../src/store/view/components/dashboard/DashboardHeader/DashboardHeader.css";
import "../src/store/view/components/dashboard/CategoryFilter/CategoryFilter.css";
// 🎯 NUEVO: Header responsivo del dashboard
import "../src/store/view/components/DashboardResponsiveHeader.css";

// 🔥 NUEVO: Estilos de CreateProduct - IMPORTARLOS AQUÍ
import "../src/features/store/view/pages/CreateProductPage.module.css";

// Estilos de Dashboard - Productos y Paginación
import "../src/store/view/components/DashboardProducts.css";
import "../src/shared/styles/Pagination.css";
// 🆕 DASHBOARD STATS PAGE
import "../src/store/view/pages/DashboardStatsPage.css";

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

// Importar ThemeProvider
import { ThemeProvider } from "../src/shared/context/ThemeContext";

// Importar UserSyncProvider para sincronización automática con Clerk
import { UserSyncProvider } from "../src/shared/data/Login/UserSyncProvider";

// Importar ToastProvider para notificaciones
import { ToastProvider } from "../src/shared/components/Toast";

// Importar LoadingTransition
import LoadingTransition from "../src/features/shared/components/LoadingTransition";

// Importar LoadingContext
import { LoadingProvider } from "../src/shared/context/LoadingContext";

// Importar hooks necesarios
import { useEffect } from "react";
import { useRouter } from "next/router";
import { useTheme } from "../src/shared/context/ThemeContext";
import { useLoading } from "../src/shared/context/LoadingContext";

// Componente wrapper para envolver la app dentro del ThemeProvider
function AppContent({ Component, pageProps }) {
  const router = useRouter();
  const { isDark } = useTheme();
  const {
    isLoading,
    isLoadingDisabled,
    startLoading,
    stopLoading,
    bypassLoading,
  } = useLoading();

  // Aggressively bypass any loading screens with multiple timed attempts
  useEffect(() => {
    const bypassAllLoading = () => {
      console.log("🚀 Bypassing loading screens");
      bypassLoading();

      // Force DOM cleanup
      if (typeof window !== "undefined") {
        // Hide common loading elements
        const selectors = [
          '[class*="loading"]',
          '[class*="Loading"]',
          '[class*="spinner"]',
          '[class*="Spinner"]',
          '[class*="loader"]',
          '[class*="Loader"]',
          '[style*="z-index: 999"]',
          '[style*="z-index: 9999"]',
          '[style*="z-index: 99999"]',
          ".loading",
          ".loader",
          ".spinner",
          ".progress-bar",
          ".progress",
        ];

        selectors.forEach((selector) => {
          try {
            document.querySelectorAll(selector).forEach((el) => {
              el.style.display = "none";
              el.style.opacity = "0";
              el.style.visibility = "hidden";
              el.style.pointerEvents = "none";
            });
          } catch (e) {}
        });

        // Enable scrolling
        document.body.style.overflow = "auto";
        document.body.style.pointerEvents = "auto";
        document.documentElement.style.overflow = "auto";
      }
    };

    // Immediate bypass
    bypassAllLoading();

    // Delayed bypasses to catch late-loading screens
    const timeout1 = setTimeout(bypassAllLoading, 100); // 100ms
    const timeout2 = setTimeout(bypassAllLoading, 500); // 500ms
    const timeout3 = setTimeout(bypassAllLoading, 1000); // 1 second
    const timeout4 = setTimeout(bypassAllLoading, 2000); // 2 seconds
    const timeout5 = setTimeout(bypassAllLoading, 5000); // 5 seconds

    // Periodic bypass every 10 seconds as safety net
    const interval = setInterval(bypassAllLoading, 10000);

    // Inject CSS to hide loading elements
    if (typeof window !== "undefined") {
      const style = document.createElement("style");
      style.textContent = `
        [class*="loading"],
        [class*="Loading"],
        [class*="spinner"],
        [class*="Spinner"],
        [class*="loader"],
        [class*="Loader"],
        .loading, .loader, .spinner, .progress-bar, .progress {
          display: none !important;
          opacity: 0 !important;
          visibility: hidden !important;
          pointer-events: none !important;
        }

        body.loading-active,
        html.loading-active,
        body[class*="loading"],
        html[class*="loading"] {
          overflow: auto !important;
          pointer-events: auto !important;
        }

        /* Hide any fixed/absolute overlays */
        div[style*="position: fixed"],
        div[style*="position: absolute"] {
          max-height: 0 !important;
          max-width: 0 !important;
          overflow: hidden !important;
        }
      `;
      document.head.appendChild(style);
    }

    return () => {
      clearInterval(interval);
      clearTimeout(timeout1);
      clearTimeout(timeout2);
      clearTimeout(timeout3);
      clearTimeout(timeout4);
      clearTimeout(timeout5);
    };
  }, [bypassLoading]);

  useEffect(() => {
    const handleStart = () => {
      if (!isLoadingDisabled) {
        startLoading();
      }
    };

    const handleComplete = () => {
      stopLoading();
      // Also trigger bypass on route completion
      bypassLoading();
    };

    router.events.on("routeChangeStart", handleStart);
    router.events.on("routeChangeComplete", handleComplete);
    router.events.on("routeChangeError", handleComplete);

    return () => {
      router.events.off("routeChangeStart", handleStart);
      router.events.off("routeChangeComplete", handleComplete);
      router.events.off("routeChangeError", handleComplete);
    };
  }, [
    router.events,
    startLoading,
    stopLoading,
    isLoadingDisabled,
    bypassLoading,
  ]);

  // Additional bypass on component mount and after render
  useEffect(() => {
    // Bypass after initial render
    const timeout = setTimeout(() => {
      bypassLoading();
    }, 3000); // 3 seconds after mount

    return () => clearTimeout(timeout);
  }, [bypassLoading]);

  return (
    <>
      <LoadingTransition
        isVisible={isLoading && !isLoadingDisabled}
        isDark={isDark}
      />

      <Component {...pageProps} />
    </>
  );
}

function MyApp({ Component, pageProps }) {
  // Capturar errores de renderizado
  if (typeof window !== "undefined") {
    window.addEventListener("error", (event) => {
      console.error(
        "❌ [Error Global]:",
        event.error?.message || event.message,
      );
      console.error("📍 Stack:", event.error?.stack);
    });

    window.addEventListener("unhandledrejection", (event) => {
      console.error("❌ [Promise Rejection]:", event.reason);
    });
  }

  return (
    <ClerkProvider localization={esES} {...pageProps}>
      <UserSyncProvider>
        <PlazoletasProvider>
          <ContactosEmpresaProvider>
            <RedesSocialesProvider>
              <ThemeProvider>
                <LoadingProvider>
                  <ToastProvider>
                    <AppContent Component={Component} pageProps={pageProps} />
                  </ToastProvider>
                </LoadingProvider>
              </ThemeProvider>
            </RedesSocialesProvider>
          </ContactosEmpresaProvider>
        </PlazoletasProvider>
      </UserSyncProvider>
    </ClerkProvider>
  );
}

export default MyApp;
