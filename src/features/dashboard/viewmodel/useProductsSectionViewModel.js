import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { useUser } from '@clerk/nextjs';
import { useToast } from '@/shared/components/Toast';
import { useProductModal } from '@/features/products';
import {
  deleteProductById,
  getDashboardProductsByUserId,
  getProductDetailsById,
  invalidateDashboardProductsCache
} from '../application/use-cases/products-dashboard.use-case';
import { touchImageUrlsFromData } from '@/shared/utils/imageProxy';

const PRODUCTS_PER_PAGE_DESKTOP = 12;
const PRODUCTS_PER_PAGE_MOBILE = 8;

const clearProductsLocalCache = () => {
  if (typeof window === 'undefined') {
    return;
  }

  const cacheKeys = Object.keys(localStorage).filter((key) => key.startsWith('products_cache_'));
  cacheKeys.forEach((key) => localStorage.removeItem(key));
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const useProductsSectionViewModel = () => {
  const router = useRouter();
  const { user } = useUser();
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const [isTabletOrMobile, setIsTabletOrMobile] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(null);
  const [storeId, setStoreId] = useState(null);

  const {
    isModalOpen,
    selectedProduct: productToView,
    openProductModal,
    closeProductModal
  } = useProductModal();

  const isTouchDevice =
    typeof window !== 'undefined' &&
    ('ontouchstart' in window || navigator.maxTouchPoints > 0);

  const productsPerPage = isMobile ? PRODUCTS_PER_PAGE_MOBILE : PRODUCTS_PER_PAGE_DESKTOP;

  const totalPages = useMemo(() => {
    return Math.ceil(products.length / productsPerPage);
  }, [products.length, productsPerPage]);

  const currentProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * productsPerPage;
    const endIndex = startIndex + productsPerPage;
    return products.slice(startIndex, endIndex);
  }, [currentPage, products, productsPerPage]);

  const getPageNumbers = () => {
    const delta = 2;
    const pages = [];

    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    pages.push(1);

    let rangeStart = Math.max(2, currentPage - delta);
    let rangeEnd = Math.min(totalPages - 1, currentPage + delta);

    if (currentPage <= delta + 2) {
      rangeEnd = Math.min(totalPages - 1, 5);
    }

    if (currentPage >= totalPages - delta - 1) {
      rangeStart = Math.max(2, totalPages - 4);
    }

    if (rangeStart > 2) {
      pages.push('...');
    }

    for (let i = rangeStart; i <= rangeEnd; i += 1) {
      pages.push(i);
    }

    if (rangeEnd < totalPages - 1) {
      pages.push('...');
    }

    if (totalPages > 1) {
      pages.push(totalPages);
    }

    return pages;
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  const loadProducts = async () => {
    try {
      setLoading(true);

      if (!user?.id) {
        setProducts([]);
        setStoreId(null);
        return;
      }

      const dashboardData = await getDashboardProductsByUserId(user.id);
      setStoreId(dashboardData.storeId);
      setProducts(dashboardData.products || []);
      setCurrentPage(1);
    } catch (error) {
      toast.error(error.message || 'Error al cargar productos');
      setProducts([]);
      setStoreId(null);
    } finally {
      setLoading(false);
    }
  };

  const reloadProducts = async () => {
    try {
      if (!user?.id) {
        return;
      }

      clearProductsLocalCache();
      const currentStoreId = storeId || (await getDashboardProductsByUserId(user.id)).storeId;
      if (!currentStoreId) {
        setProducts([]);
        return;
      }

      await invalidateDashboardProductsCache(currentStoreId).catch(() => null);
      await wait(200);

      const refreshedData = await getDashboardProductsByUserId(user.id);
      setStoreId(refreshedData.storeId);
      setProducts(refreshedData.products || []);
    } catch (error) {
      toast.error('Error al recargar productos');
    }
  };

  useEffect(() => {
    if (router.query.openCreateProduct === 'true') {
      setShowCreateModal(true);
      const { openCreateProduct, ...restQuery } = router.query;
      router.replace({ pathname: router.pathname, query: restQuery }, undefined, { shallow: true });
    }
  }, [router, router.query.openCreateProduct]);

  useEffect(() => {
    if (user) {
      loadProducts();
    }
  }, [user]);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      setIsTabletOrMobile(window.innerWidth < 1024);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    const productsSection = document.querySelector('.dashboard-products-section');
    if (productsSection) {
      productsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateProduct = () => {
    setSelectedProduct(null);
    setShowCreateModal(true);
  };

  const handleEditProduct = async (event, product) => {
    event.stopPropagation();
    try {
      const fullProduct = await getProductDetailsById(product.id);
      if (fullProduct) {
        setSelectedProduct(fullProduct);
      } else {
        toast.warning('No se pudo obtener el detalle completo; usando datos de respaldo para editar', 5000);
        setSelectedProduct(product);
      }
      setShowEditModal(true);
    } catch (error) {
      toast.warning('Error de red al cargar detalle completo; usando datos de respaldo', 5000);
      setSelectedProduct(product);
      setShowEditModal(true);
    }
  };

  const handleOpenProductModal = async (productId) => {
    const fullProduct = await getProductDetailsById(productId);
    openProductModal(fullProduct);
  };

  const handleProductCreated = () => {
    clearProductsLocalCache();
    toast.success('Producto creado exitosamente');
    setShowCreateModal(false);
    setTimeout(() => {
      reloadProducts();
    }, 100);
  };

  const handleProductUpdated = () => {
    clearProductsLocalCache();
    toast.success('Producto actualizado exitosamente');
    setShowEditModal(false);
    setSelectedProduct(null);
    setTimeout(() => {
      reloadProducts();
    }, 500);
  };

  const handleDeleteProduct = (event, product) => {
    event.stopPropagation();
    setProductToDelete(product);
    setShowDeleteModal(true);
  };

  const confirmDeleteProduct = async () => {
    if (!productToDelete) {
      return;
    }

    try {
      const result = await deleteProductById(productToDelete.id);
      touchImageUrlsFromData(productToDelete, result);
      toast.success(`Producto "${productToDelete.name}" eliminado exitosamente`);
      clearProductsLocalCache();
      await reloadProducts();
      setShowDeleteModal(false);
      setProductToDelete(null);
    } catch (error) {
      toast.error(error.message || 'Error al eliminar el producto');
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setProductToDelete(null);
  };

  return {
    state: {
      currentProducts,
      currentPage,
      isMobile,
      isModalOpen,
      isTabletOrMobile,
      isTouchDevice,
      loading,
      mobileMenuOpen,
      productToDelete,
      productToView,
      products,
      selectedProduct,
      showCreateModal,
      showDeleteModal,
      showEditModal,
      totalPages
    },
    actions: {
      cancelDelete,
      closeProductModal,
      confirmDeleteProduct,
      formatPrice,
      getPageNumbers,
      handleCreateProduct,
      handleDeleteProduct,
      handleEditProduct,
      handleOpenProductModal,
      handlePageChange,
      handleProductCreated,
      handleProductUpdated,
      setMobileMenuOpen,
      setSelectedProduct,
      setShowCreateModal,
      setShowEditModal
    }
  };
};
