import React from "react";
import { CreateProductModal } from "../../../store/view/pages/components/CreateProductModal";
import { ProductCard } from "../../../category/view/components/ProductCard/ProductCard";
import { ProductDetailModal } from "../../../products";
import ProfessionalModal from "../../../../shared/components/Modal/ProfessionalModal";
import { useProductsSectionViewModel } from "../../viewmodel/useProductsSectionViewModel";
import { useTheme } from "@/shared/context/ThemeContext";

export default function ProductsSection({ onProductClick }) {
  const { isDark, toggleTheme } = useTheme();
  const { state, actions } = useProductsSectionViewModel();
  const {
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
    totalPages,
  } = state;
  const {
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
    setShowEditModal,
  } = actions;

  return (
    <div className="dashboard-products-section">
      <div className="dashboard-products-header">
        <h2 className="dashboard-products-title">Gestión de Productos</h2>

        <button onClick={handleCreateProduct} className="dashboard-create-btn">
          <span style={{ fontSize: "16px", fontWeight: "bold" }}>+</span>
          Crear Producto
        </button>
      </div>

      {loading ? (
        <div
          style={{
            textAlign: "center",
            padding: "3rem",
            color: "#6b7280",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <img
            src="/assets/loading/cargando.gif"
            alt="Cargando..."
            style={{
              width: "80px",
              height: "80px",
              marginBottom: "1.5rem",
              mixBlendMode: "multiply",
              filter: "contrast(1.2)",
            }}
          />
          <p>Cargando productos...</p>
        </div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: "center", padding: "3rem", color: "#6b7280" }}>
          <p>No tienes productos aún. ¡Crea tu primer producto!</p>
        </div>
      ) : (
        <div className="dashboard-products-grid">
          {currentProducts.map((product) => {
            const productCard = {
              ...product,
              clicks: product.clicks || 0,
            };

            return (
              <div
                key={product.id}
                style={{ position: "relative" }}
                onMouseEnter={(e) => {
                  if (!isMobile) {
                    const actions = e.currentTarget.querySelector(
                      ".product-dashboard-actions",
                    );
                    if (actions) actions.style.opacity = "1";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isMobile) {
                    const actions = e.currentTarget.querySelector(
                      ".product-dashboard-actions",
                    );
                    if (actions) actions.style.opacity = "0";
                  }
                }}
              >
                <div className="product-card-wrapper">
                  {/* ProductCard estándar idéntico a plazoletas/tiendas */}
                  <ProductCard
                    product={productCard}
                    formatPrice={formatPrice}
                    onClick={() => {
                      // En móvil touch, abrir menú contextual
                      if (isMobile && isTouchDevice) {
                        setMobileMenuOpen(
                          mobileMenuOpen === product.id ? null : product.id,
                        );
                      } else {
                        // En desktop, abrir modal directamente
                        if (onProductClick) {
                          onProductClick(productCard);
                        }
                        handleOpenProductModal(productCard.id);
                        if (onProductClick) onProductClick(productCard.id);
                      }
                    }}
                  />

                  {/* Menú contextual móvil */}
                  {isMobile &&
                    isTouchDevice &&
                    mobileMenuOpen === product.id && (
                      <div className="mobile-context-menu">
                        <button
                          className="mobile-menu-option mobile-menu-view"
                          onClick={(e) => {
                            e.stopPropagation();
                            setMobileMenuOpen(null);
                            if (onProductClick) {
                              onProductClick(productCard);
                            }
                            handleOpenProductModal(productCard.id);
                          }}
                        >
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                          Ver
                        </button>
                        <button
                          className="mobile-menu-option mobile-menu-edit"
                          onClick={(e) => {
                            e.stopPropagation();
                            setMobileMenuOpen(null);
                            handleEditProduct(e, product);
                          }}
                        >
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                          </svg>
                          Editar
                        </button>
                        <button
                          className="mobile-menu-option mobile-menu-delete"
                          onClick={(e) => {
                            e.stopPropagation();
                            setMobileMenuOpen(null);
                            handleDeleteProduct(e, product);
                          }}
                        >
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          </svg>
                          Eliminar
                        </button>
                      </div>
                    )}
                </div>
                {/* Botones de gestión en desktop (hover) */}
                {!isMobile && (
                  <div
                    className="product-dashboard-actions"
                    style={{
                      position: "absolute",
                      bottom: 12,
                      left: 12,
                      right: 12,
                      display: "flex",
                      gap: 8,
                      opacity: 0,
                      transition: "opacity 0.2s ease",
                      pointerEvents: "none",
                    }}
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditProduct(e, product);
                      }}
                      style={{
                        flex: 1,
                        background: "rgba(59, 130, 246, 0.95)",
                        color: "white",
                        border: "none",
                        borderRadius: 8,
                        padding: "10px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 6,
                        fontSize: "14px",
                        fontWeight: 600,
                        pointerEvents: "auto",
                        backdropFilter: "blur(8px)",
                      }}
                      title="Editar"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                      Editar
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteProduct(e, product);
                      }}
                      style={{
                        flex: 1,
                        background: "rgba(239, 68, 68, 0.95)",
                        color: "white",
                        border: "none",
                        borderRadius: 8,
                        padding: "10px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 6,
                        fontSize: "14px",
                        fontWeight: 600,
                        pointerEvents: "auto",
                        backdropFilter: "blur(8px)",
                      }}
                      title="Eliminar"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                      Eliminar
                    </button>
                  </div>
                )}{" "}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de Crear Producto */}
      <CreateProductModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onProductCreated={handleProductCreated}
        editMode={false}
        initialProduct={null}
      />

      {/* Modal de Editar Producto */}
      <CreateProductModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedProduct(null);
        }}
        onProductCreated={handleProductUpdated}
        editMode={true}
        initialProduct={selectedProduct}
      />

      {/* Modal de Ver Detalles del Producto */}
      <ProductDetailModal
        isOpen={isModalOpen}
        product={productToView}
        onClose={closeProductModal}
      />

      {/* Modal de Confirmación de Eliminación */}
      <ProfessionalModal
        isOpen={showDeleteModal}
        onClose={cancelDelete}
        title="¿Eliminar producto?"
        description={`Estás a punto de eliminar permanentemente "${productToDelete?.name}".`}
        type="confirm"
        items={[
          "Se eliminarán todas las imágenes",
          "Se eliminarán las etiquetas y características",
          "Esta acción no se puede deshacer",
        ]}
        primaryButton={{
          label: "Sí, eliminar",
          onClick: confirmDeleteProduct,
        }}
        secondaryButton={{
          label: "Cancelar",
          onClick: cancelDelete,
        }}
      />

      {totalPages > 1 && (
        <div className="pagination-container">
          <button
            className="pagination-btn pagination-btn-prev"
            disabled={currentPage === 1}
            onClick={() => handlePageChange(currentPage - 1)}
          >
            Anterior
          </button>

          {getPageNumbers().map((page, index) => {
            if (page === "...") {
              return (
                <span key={`ellipsis-${index}`} className="pagination-ellipsis">
                  ...
                </span>
              );
            }

            return (
              <button
                key={page}
                className={`pagination-btn${page === currentPage ? " active" : ""}`}
                onClick={() => handlePageChange(page)}
              >
                {page}
              </button>
            );
          })}

          <button
            className="pagination-btn pagination-btn-next"
            disabled={currentPage === totalPages}
            onClick={() => handlePageChange(currentPage + 1)}
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
}
