import React from "react";
import "./AddProductButton.css";

const AddProductButton = ({ fixed }) => (
  <button className={`add-product-btn${fixed ? " add-product-btn--fixed" : ""}`}>
    + Agregar producto
  </button>
);

export default AddProductButton;
