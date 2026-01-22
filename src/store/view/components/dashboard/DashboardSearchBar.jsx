import React, { useState } from "react";
import { TextField, Autocomplete } from "@mui/material";

const DashboardSearchBar = ({ products, categories, onSearch }) => {
  const [inputValue, setInputValue] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);


  const handleInputChange = (event) => {
    const value = event.target.value;
    setInputValue(value);
    onSearch(value, selectedCategory);
  };

  const handleCategoryChange = (event, value) => {
    setSelectedCategory(value);
    // Si cambia la categoría, limpiar búsqueda si la categoría es 'todos'
    if (value && value.id === 'todos') {
      setInputValue("");
      onSearch("", value);
    } else {
      onSearch(inputValue, value);
    }
  };

  return (
    <div style={{ display: "flex", gap: 16, alignItems: "center", marginBottom: 24, flexWrap: "wrap" }}>
      <TextField
        label="Buscar producto"
        variant="outlined"
        size="small"
        value={inputValue}
        onChange={handleInputChange}
        style={{ minWidth: 220, flex: 1 }}
      />
      <Autocomplete
        options={categories}
        getOptionLabel={option => option?.name || ""}
        value={selectedCategory}
        onChange={handleCategoryChange}
        style={{ minWidth: 180 }}
        renderInput={(params) => (
          <TextField {...params} label="Categoría" variant="outlined" size="small" />
        )}
      />
    </div>
  );
};

export default DashboardSearchBar;
