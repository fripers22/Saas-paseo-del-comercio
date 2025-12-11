import React from "react";
// CSS importado en _app.jsx

const AddProductButton = ({ fixed }) => (
  <button className={`add-product-btn${fixed ? " add-product-btn--fixed" : ""}`}>
    + Agregar producto
  </button>
);

export default AddProductButton;
