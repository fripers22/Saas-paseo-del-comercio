import React from "react";
import "./SearchBar.css";
// Ajuste de ruta: el hook está en viewmodel/hooks tras la reestructuración MVVM
import useSearchDropdown from "../../../viewmodel/hooks/useSearchDropdown";

export default function SearchBar({
  placeholder = "Plaza, producto, precio.",
  onSearch,
  suggestions = [],
}) {
  const {
    open,
    value,
    onChange,
    toggleDropdown,
    containerRef,
  } = useSearchDropdown({ initialOpen: false, initialValue: "" });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(value.trim());
  };

  const handleSelect = (s) => {
    if (onSearch) onSearch(s);
  };

  return (
    <>
      {open && <div className="searchbar-overlay" onClick={toggleDropdown} aria-hidden="true" />}
      <div className="searchbar-center-wrapper" ref={containerRef}>
      <div className={`searchbar-container ${open ? "" : "collapsed"}`}>
        <form className="searchbar-header" onSubmit={handleSubmit}>
          <img
            className="searchbar-icon"
            src="/assets/IconsButtonsHome/lupa.avif"
            alt="Buscar"
            width={44}
            height={44}
          />
          {open && (
            <input
              className="searchbar-input"
              type="text"
              value={value}
              onChange={onChange}
              placeholder={placeholder}
              aria-label="Buscar"
              autoFocus
            />
          )}
          <button
            type="button"
            className={`searchbar-toggle ${open ? "direction-left" : "direction-right"}`}
            aria-label={open ? "Ocultar barra de búsqueda" : "Mostrar barra de búsqueda"}
            aria-expanded={open}
            onClick={toggleDropdown}
          />
        </form>

        {open && (
          <div className={`searchbar-dropdown ${open ? "open" : ""}`}>
            <div className="searchbar-suggestions">
              {suggestions.length === 0 ? (
                <div className="searchbar-suggestion" style={{ color: "#6b7280" }}>
                  Empieza a escribir para ver sugerencias
                </div>
              ) : (
                suggestions.map((s, i) => (
                  <div
                    key={`${s}-${i}`}
                    className="searchbar-suggestion"
                    onClick={() => handleSelect(s)}
                  >
                    {s}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
      </div>
    </>
  );
}
