import { useEffect, useRef, useState } from 'react';

// Hook reconstruido: gestiona apertura/cierre y valor de la barra de búsqueda
// con cierre automático al hacer click fuera del contenedor.
export default function useSearchDropdown({ initialOpen = false, initialValue = '' } = {}) {
	const [open, setOpen] = useState(initialOpen);
	const [value, setValue] = useState(initialValue);
	const containerRef = useRef(null);

	useEffect(() => {
		if (typeof document === 'undefined') return;
		
		const handleClickOutside = (e) => {
			if (!containerRef.current) return;
			if (!containerRef.current.contains(e.target)) {
				setOpen(false);
			}
		};
		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, []);

	const toggleDropdown = () => setOpen(o => !o);
	const onChange = (e) => setValue(e.target.value);

	return { open, value, onChange, toggleDropdown, containerRef };
}
