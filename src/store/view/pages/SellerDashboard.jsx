
// Componentes del Dashboard - COMPONENTES PROFESIONALES INTEGRADOS
import SidebarDashboard from "../components/SidebarDashboard";
import ProfileImageUploader from "../components/ProfileImageUploader";
import DashboardHeader from "../components/dashboard/DashboardHeader/DashboardHeader";
// DashboardStats se importa dinámicamente donde se usa
// CSS importado en _app.jsx

import React, { useState } from "react";
// ...existing imports...

// Estado global simulado para demo (puedes conectar con contexto real)
const initialProducts = [
  { id: 1, name: "Zapatos Urbanos", clicks: 5 },
  { id: 2, name: "Silla de Oficina", clicks: 2 },
  { id: 3, name: "Juguete Educativo", clicks: 8 }
];

const SellerDashboard = ({ children, activeSection, onSectionChange }) => {
  const [products] = useState(initialProducts);
  const stats = {
    totalViews: products.reduce((a, b) => a + (b.clicks || 0), 0),
    mostViewedProduct: products.length ? products.reduce((max, p) => p.clicks > max.clicks ? p : max, products[0]).name : "",
  };

  const handleLogout = () => {
    alert("Cerrar sesión");
  };

  // Pasar props a children de forma segura
  const childrenWithProps = React.isValidElement(children) 
    ? React.cloneElement(children, { stats, products, activeSection, onSectionChange })
    : children;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f1f5f9", gap: "24px" }}>
      <SidebarDashboard 
        onLogout={handleLogout} 
        profileImageComponent={<ProfileImageUploader />}
        activeSection={activeSection}
        onSectionChange={onSectionChange}
      />
      <main style={{ 
        flex: 1, 
        display: "flex", 
        flexDirection: "column",
        marginRight: "24px",
        marginTop: "24px",
        marginBottom: "24px"
      }}>
        <DashboardHeader />
        <div style={{ 
          flex: 1, 
          padding: "32px", 
          background: "#ffffff",
          borderRadius: "16px",
          boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
          border: "1px solid #e2e8f0",
          marginTop: "16px",
          overflow: "auto"
        }}>
          {childrenWithProps}
        </div>
      </main>
    </div>
  );
};

export default SellerDashboard;
