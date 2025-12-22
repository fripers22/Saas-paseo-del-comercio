
// Componentes del Dashboard - COMPONENTES PROFESIONALES INTEGRADOS
import SidebarDashboard from "../components/SidebarDashboard";
import ProfileImageUploader from "../components/ProfileImageUploader";
import DashboardResponsiveHeader from "../components/DashboardResponsiveHeader";
// DashboardStats se importa dinámicamente donde se usa
// CSS importado en _app.jsx

import React, { useState, useEffect } from "react";
// ...existing imports...

// Estado global simulado para demo (puedes conectar con contexto real)
const initialProducts = [
  { id: 1, name: "Zapatos Urbanos", clicks: 5 },
  { id: 2, name: "Silla de Oficina", clicks: 2 },
  { id: 3, name: "Juguete Educativo", clicks: 8 }
];

const SellerDashboard = ({ children, activeSection, onSectionChange }) => {
  const [products] = useState(initialProducts);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Detectar cambios de tema
  useEffect(() => {
    const checkTheme = () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      setIsDarkMode(isDark);
    };

    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });

    return () => observer.disconnect();
  }, []);
  const stats = {
    totalViews: products.reduce((a, b) => a + (b.clicks || 0), 0),
    mostViewedProduct: products.length ? products.reduce((max, p) => p.clicks > max.clicks ? p : max, products[0]).name : "",
  };

  const handleLogout = () => {
    try {
      console.log("Cerrando sesión...");
      if (typeof window !== 'undefined') {
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    } catch (error) {
      console.error('Error durante logout:', error);
    }
  };

  // Toggle del sidebar móvil desde header
  const handleMobileSidebarToggle = () => {
    setIsMobileSidebarOpen(prev => !prev);
  };

  // Manejo de cambio de sección
  const handleSectionChange = (sectionId) => {
    if (onSectionChange) {
      onSectionChange(sectionId);
    }
    // Cerrar sidebar móvil al cambiar sección
    setIsMobileSidebarOpen(false);
  };

  // Renderizar props mejorados para children
  const childrenWithProps = React.Children.map(children, child => {
    if (React.isValidElement(child)) {
      return React.cloneElement(child, {
        stats,
        products,
        isDarkMode,
        activeSection,
        onSectionChange: handleSectionChange
      });
    }
    return child;
  });

  return (
    <div style={{ 
      display: "flex", 
      minHeight: "100vh", 
      background: isDarkMode ? "#1a1a1a" : "#f1f5f9", 
      transition: "background-color 0.3s ease",
      position: "relative"
    }}>
      
      {/* 📱 Header responsivo con navegación dashboard */}
      <DashboardResponsiveHeader
        onMenuToggle={handleMobileSidebarToggle}
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
        isMobileMenuOpen={isMobileSidebarOpen}
      />

      {/* 🗂️ Sidebar con control móvil desde header */}
      <SidebarDashboard 
        onLogout={handleLogout} 
        profileImageComponent={<ProfileImageUploader />}
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
        // Props para control móvil desde header
        isMobileOpen={isMobileSidebarOpen}
        onMobileClose={() => setIsMobileSidebarOpen(false)}
      />
      
      {/* 📱 Backdrop para cerrar sidebar en móvil */}
      {isMobileSidebarOpen && (
        <div 
          style={{
            position: 'fixed',
            top: '80px',
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1999,
            display: 'block'
          }}
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* 🏠 Contenido principal */}
      <main style={{ 
        flex: 1, 
        display: "flex", 
        flexDirection: "column",
        marginLeft: "280px", // Desktop sidebar width
        paddingTop: "80px", // Header height
        transition: "margin-left 0.3s ease",
        // Responsive adjustments
        ...(typeof window !== 'undefined' && window.innerWidth <= 1024 && {
          marginLeft: "0"
        })
      }}>
        <div style={{ 
          flex: 1, 
          padding: "2rem", 
          background: isDarkMode ? "#1a1a1a" : "#ffffff",
          margin: "1rem",
          borderRadius: "16px",
          boxShadow: isDarkMode 
            ? "0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2)" 
            : "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
          border: isDarkMode ? "1px solid #374151" : "1px solid #e2e8f0",
          color: isDarkMode ? "#f9fafb" : "inherit",
          transition: "all 0.3s ease",
          overflow: "auto",
          // Mobile responsive
          ...(typeof window !== 'undefined' && window.innerWidth <= 768 && {
            padding: "0.5rem 0.25rem",
            margin: "0.25rem 0"
          })
        }}>
          {childrenWithProps}
        </div>
      </main>
      
      {/* Responsive styles */}
      <style jsx>{`
        @media (max-width: 1024px) {
          main {
            margin-left: 0 !important;
          }
        }
      `}</style>
    </div>
  );
};

export default SellerDashboard;
