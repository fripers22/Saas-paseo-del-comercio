
// ...eliminado, ya que se importa abajo...
// ...eliminado, ya que se importa abajo...

import SidebarDashboard from "../components/SidebarDashboard";
import "../components/SidebarDashboard.css";

import ProfileImageUploader from "../components/ProfileImageUploader";
import "../components/ProfileImageUploader.css";

import DashboardHeader from "../components/DashboardHeader";
import "../components/DashboardHeader.css";

import DashboardStats from "../components/DashboardStats";
import "../components/DashboardStats.css";

import AddProductButton from "../components/AddProductButton";
import "../components/AddProductButton.css";
import SellerProductsGrid from "../components/SellerProductsGrid";
import "../components/ProductActions.css";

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
