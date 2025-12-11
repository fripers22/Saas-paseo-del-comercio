
// Componentes del Dashboard
import SidebarDashboard from "../components/SidebarDashboard";
import ProfileImageUploader from "../components/ProfileImageUploader";
import DashboardHeader from "../components/DashboardHeader";
import DashboardStats from "../components/DashboardStats";
import AddProductButton from "../components/AddProductButton";
import SellerProductsGrid from "../components/SellerProductsGrid";
// CSS importado en _app.jsx

import React, { useState } from "react";
// ...existing imports...

// Estado global simulado para demo (puedes conectar con contexto real)
const initialProducts = [
  { id: 1, name: "Zapatos Urbanos", clicks: 5 },
  { id: 2, name: "Silla de Oficina", clicks: 2 },
  { id: 3, name: "Juguete Educativo", clicks: 8 }
];

const SellerDashboard = ({ children }) => {
  const [products] = useState(initialProducts);
  const stats = {
    totalViews: products.reduce((a, b) => a + (b.clicks || 0), 0),
    mostViewedProduct: products.length ? products.reduce((max, p) => p.clicks > max.clicks ? p : max, products[0]).name : "",
  };

  const handleLogout = () => {
    alert("Cerrar sesión");
  };

  // Clonar children y pasar props
  const childrenWithProps = React.cloneElement(children, { stats, products });

  return (
    <div style={{ display: "flex", minHeight: "100vh", flexWrap: "wrap" }}>
      <SidebarDashboard onLogout={handleLogout} profileImageComponent={<ProfileImageUploader />} />
      <main style={{ flex: 1, padding: "2rem" }}>
        <DashboardHeader />
        {childrenWithProps}
      </main>
    </div>
  );
};

export default SellerDashboard;
