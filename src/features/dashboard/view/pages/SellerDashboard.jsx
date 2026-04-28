
// Componentes del Dashboard - COMPONENTES PROFESIONALES INTEGRADOS
import dynamic from 'next/dynamic';
import React, { useState, useEffect } from "react";

// Importaciones dinámicas para evitar errores de SSR con hooks
const SidebarDashboard = dynamic(() => import("../../../../store/view/components/SidebarDashboard"), {
  ssr: false
});

const ProfileImageUploader = dynamic(() => import("../../../../store/view/components/ProfileImageUploader"), {
  ssr: false
});

const BottomNavigation = dynamic(() => import("../../../../store/view/components/BottomNavigation"), {
  ssr: false
});
// ...existing imports...

// Estado global simulado para demo (puedes conectar con contexto real)
const initialProducts = [
  { id: 1, name: "Zapatos Urbanos", clicks: 5 },
  { id: 2, name: "Silla de Oficina", clicks: 2 },
  { id: 3, name: "Juguete Educativo", clicks: 8 }
];

const SellerDashboard = ({ children }) => {
  const [products] = useState(initialProducts);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  
  // Manejo interno de activeSection con sessionStorage
  const [activeSection, setActiveSection] = useState(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('dashboardActiveSection') || 'productos';
    }
    return 'productos';
  });

  // Guardar en sessionStorage cuando cambie
  useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('dashboardActiveSection', activeSection);
    }
  }, [activeSection]);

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
    setActiveSection(sectionId);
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
      background: isDarkMode ? "#1a1a1a" : "#ffffff", 
      transition: "background-color 0.3s ease",
      position: "relative"
    }}>
      
      {/* ️ Sidebar con control móvil desde header */}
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
            top: '0',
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
        paddingTop: "16px", // Espacio superior mínimo
        transition: "margin-left 0.3s ease",
        // Responsive adjustments
        ...(typeof window !== 'undefined' && window.innerWidth <= 1024 && {
          marginLeft: "0"
        })
      }}>
        <div style={{ 
          flex: 1, 
          padding: "2rem 2rem", 
          background: isDarkMode ? "#1a1a1a" : "#ffffff",
          margin: "0",
          borderRadius: "0",
          boxShadow: "none",
          border: "none",
          color: isDarkMode ? "#f9fafb" : "inherit",
          transition: "all 0.3s ease",
          overflow: "auto",
          minHeight: "100vh",
          // Mobile responsive
          ...(typeof window !== 'undefined' && window.innerWidth <= 768 && {
            padding: "1rem 12px",  // Padding lateral reducido en móvil
            paddingBottom: "80px"  // Espacio para bottom navigation
          })
        }}>
          {childrenWithProps}
        </div>
      </main>
      
      {/* 📱 Bottom Navigation - Solo visible en mobile */}
      <BottomNavigation 
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
      />
      
      {/* Responsive styles */}
      <style jsx>{`
        @media (max-width: 1024px) {
          main {
            margin-left: 0 !important;
          }
        }
        
        @media (max-width: 767px) {
          main > div {
            padding: 1rem 12px 80px 12px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default SellerDashboard;
