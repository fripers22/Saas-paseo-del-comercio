import { useCallback, useEffect, useRef, useState } from "react";

// Hook para manejar la lógica del input de búsqueda desplegable
export default function useSearchDropdown({ initialOpen = false, initialValue = "" } = {}) {
  const [open, setOpen] = useState(initialOpen);
  const [value, setValue] = useState(initialValue);
  const containerRef = useRef(null);

  const openDropdown = useCallback(() => setOpen(true), []);
  const closeDropdown = useCallback(() => setOpen(false), []);
  const toggleDropdown = useCallback(() => setOpen((o) => !o), []);

  const onChange = useCallback((e) => setValue(e.target.value), []);

  // Cerrar al hacer click fuera
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Exponer API limpia
  return {
    open,
    value,
    setValue,
    openDropdown,
    closeDropdown,
    toggleDropdown,
    onChange,
    containerRef,
  };
}
