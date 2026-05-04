import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, renderHook } from '@testing-library/react';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn()
  }),
  usePathname: () => '/dashboard',
  useSearchParams: () => new URLSearchParams()
}));

vi.mock('@/components/OptimizedImage', () => ({
  selectBestImageUrl: vi.fn(() => 'https://cdn.example.com/mock-logo.jpg')
}));

vi.mock('../src/features/store/view/pages/hooks/useStoreForm.js', () => ({
  useStoreForm: vi.fn(() => ({
    storeData: {
      name: '',
      description: '',
      logo: '',
      location: { address: '' }
    },
    setStoreData: vi.fn(),
    handleChange: vi.fn(),
    handleSocialMediaChange: vi.fn()
  }))
}));

vi.mock('../src/features/store/view/pages/hooks/useTags.js', () => ({
  useTags: vi.fn(() => ({
    tags: [],
    setTags: vi.fn(),
    setTagText: vi.fn(),
    setTagIcon: vi.fn(),
    setTagColor: vi.fn()
  }))
}));

vi.mock('../src/features/store/view/pages/hooks/useBusinessDays.js', () => ({
  useBusinessDays: vi.fn(() => ({
    businessDays: [],
    setBusinessDays: vi.fn(),
    setDefaultOpenTime: vi.fn(),
    setDefaultCloseTime: vi.fn()
  }))
}));

vi.mock('../src/features/store/view/pages/hooks/useFileUpload.js', () => ({
  useFileUpload: vi.fn(() => ({
    setLogoPreview: vi.fn(),
    setBannerPreview: vi.fn()
  }))
}));

vi.mock('../src/features/dashboard/infrastructure/repositories/products-realtime.repository.js', () => ({
  subscribeToProductsRealtime: vi.fn(() => ({
    channel: { id: 'mock-channel' },
    unsubscribe: vi.fn()
  }))
}));

const handleCreateProduct = vi.fn();
const handleOpenProductModal = vi.fn();
const handlePageChange = vi.fn();

vi.mock('../src/features/dashboard/viewmodel/useProductsSectionViewModel.js', () => ({
  useProductsSectionViewModel: vi.fn(() => ({
    state: {
      currentProducts: [{ id: 10, name: 'Producto Smoke', clicks: 0 }],
      currentPage: 1,
      isMobile: false,
      isModalOpen: false,
      isTabletOrMobile: false,
      isTouchDevice: false,
      loading: false,
      mobileMenuOpen: null,
      productToDelete: null,
      productToView: null,
      products: [{ id: 10, name: 'Producto Smoke', clicks: 0 }],
      selectedProduct: null,
      showCreateModal: false,
      showDeleteModal: false,
      showEditModal: false,
      totalPages: 1
    },
    actions: {
      cancelDelete: vi.fn(),
      closeProductModal: vi.fn(),
      confirmDeleteProduct: vi.fn(),
      formatPrice: vi.fn(() => '$ 100'),
      getPageNumbers: vi.fn(() => [1]),
      handleCreateProduct,
      handleDeleteProduct: vi.fn(),
      handleEditProduct: vi.fn(),
      handleOpenProductModal,
      handlePageChange,
      handleProductCreated: vi.fn(),
      handleProductUpdated: vi.fn(),
      setMobileMenuOpen: vi.fn(),
      setSelectedProduct: vi.fn(),
      setShowCreateModal: vi.fn(),
      setShowEditModal: vi.fn()
    }
  }))
}));

vi.mock('../src/features/store/view/components/CreateProductModal.jsx', () => ({
  CreateProductModal: () => <div data-testid="create-product-modal" />,
  default: () => <div data-testid="create-product-modal" />
}));

vi.mock('../src/store/view/components/CreateProductModal.jsx', () => ({
  CreateProductModal: () => <div data-testid="create-product-modal" />,
  default: () => <div data-testid="create-product-modal" />
}));

vi.mock('../src/features/category/view/components/ProductCard/ProductCard.jsx', () => ({
  ProductCard: ({ product, onClick }) => (
    <button data-testid={`product-card-${product.id}`} onClick={onClick}>
      {product.name}
    </button>
  )
}));

vi.mock('../src/features/products/index.js', () => ({
  ProductDetailModal: () => <div data-testid="product-detail-modal" />
}));

vi.mock('../src/shared/components/Modal/ProfessionalModal.jsx', () => ({
  default: () => <div data-testid="professional-modal" />
}));

vi.mock('../src/shared/context/ThemeContext.jsx', () => ({
  useTheme: () => ({ isDark: false, toggleTheme: vi.fn() })
}));

vi.mock('../src/shared/components/Notifications/index.js', () => ({
  NotificationBell: () => <div data-testid="notification-bell" />
}));

import { useStoreInit } from '../src/features/store/viewmodel/useStoreInit';
import { useProductsRealtime } from '../src/features/dashboard/viewmodel/useProductsRealtime';
import ProductsSection from '../src/features/dashboard/view/components/ProductsSection';
import { subscribeToProductsRealtime } from '../src/features/dashboard/infrastructure/repositories/products-realtime.repository';

describe('Bloque 3 - Smoke checks TAREA-01', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    delete window.__updateStoreAddress;
  });

  it('useStoreInit inicializa sin errores de runtime', () => {
    const { result, unmount } = renderHook(() => useStoreInit(null, true, 'firebase-id'));

    expect(result.current).toHaveProperty('storeData');
    expect(result.current).toHaveProperty('clearForm');
    expect(typeof window.__updateStoreAddress).toBe('function');

    unmount();
    expect(window.__updateStoreAddress).toBeUndefined();
  });

  it('useProductsRealtime suscribe y limpia sin romper UI', () => {
    const onProductChange = vi.fn();
    const { unmount } = renderHook(() => useProductsRealtime(123, onProductChange));

    expect(subscribeToProductsRealtime).toHaveBeenCalledWith(
      123,
      expect.any(Function),
      expect.any(Function)
    );

    const subscription = subscribeToProductsRealtime.mock.results[0].value;
    unmount();

    expect(subscription.unsubscribe).toHaveBeenCalledTimes(1);
  });

  it('ProductsSection renderiza y opera callbacks basicos', () => {
    const onProductClick = vi.fn();
    render(<ProductsSection onProductClick={onProductClick} />);

    expect(screen.getByText('Gestión de Productos')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Crear Producto'));
    expect(handleCreateProduct).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('product-card-10'));
    expect(handleOpenProductModal).toHaveBeenCalledWith(10);
    expect(onProductClick).toHaveBeenCalled();

    expect(handlePageChange).not.toHaveBeenCalled();
  });
});
