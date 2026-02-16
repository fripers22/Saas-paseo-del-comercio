import React from "react";
// CSS importado en _app.jsx

const AddProductButton = ({ fixed, onClick }) => (
  <button 
    className={`add-product-btn${fixed ? " add-product-btn--fixed" : ""}`}
    onClick={onClick}
    type="button"
  >
    <span className="add-icon">+</span> 
    <span>Crear Producto</span>
  </button>
);

export default AddProductButton;
