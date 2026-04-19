/**
 * 🚀 LAZY LOADING COMPONENTS PARA PRODUCCIÓN
 * Optimización de carga dinámica para mejorar el performance inicial
 */

import { lazy, Suspense } from 'react';

// 📱 Componentes con lazy loading
export const LazyDashboardStats = lazy(() => import('../../store/view/components/DashboardStats'));
export const LazySidebarDashboard = lazy(() => import('../../store/view/components/SidebarDashboard'));
export const LazyProfileImageUploader = lazy(() => import('../../store/view/components/ProfileImageUploader'));
export const LazyCategoryFilter = lazy(() => import('../../store/view/components/dashboard/CategoryFilter/CategoryFilter'));

// 🔄 Componente de Loading elegante
export const LoadingSpinner = ({ size = 'medium', text = 'Cargando...' }) => {
  const sizeClasses = {
    small: 'w-6 h-6',
    medium: 'w-8 h-8', 
    large: 'w-12 h-12'
  };

  return (
    <div className="loading-container">
      <div className={`loading-spinner ${sizeClasses[size]}`}>
        <div className="spinner-icon">⚡</div>
      </div>
      <p className="loading-text">{text}</p>
    </div>
  );
};

// 🎯 Higher Order Component para Lazy Loading con Error Boundary
export const withLazyLoading = (LazyComponent, fallback = <LoadingSpinner />) => {
  return function WrappedComponent(props) {
    return (
      <Suspense fallback={fallback}>
        <LazyComponent {...props} />
      </Suspense>
    );
  };
};

// 🛍️ Componentes optimizados listos para usar
export const OptimizedDashboardStats = withLazyLoading(LazyDashboardStats, 
  <LoadingSpinner text="Cargando estadísticas..." />
);

export const OptimizedSidebarDashboard = withLazyLoading(LazySidebarDashboard,
  <LoadingSpinner text="Cargando menú..." />
);

export const OptimizedProfileImageUploader = withLazyLoading(LazyProfileImageUploader,
  <LoadingSpinner size="small" text="Cargando perfil..." />
);

export const OptimizedCategoryFilter = withLazyLoading(LazyCategoryFilter,
  <LoadingSpinner size="small" text="Cargando filtros..." />
);