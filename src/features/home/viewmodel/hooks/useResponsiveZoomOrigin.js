import { useEffect } from 'react';

// Hook reconstruido: ajusta el transform-origin de un contenedor según tamaño y movimiento
// para efectos de zoom que se vean naturales en desktop y centrados en mobile.
export default function useResponsiveZoomOrigin(ref) {
	useEffect(() => {
		if (typeof window === 'undefined') return;
		
		const el = ref?.current;
		if (!el) return;

		const updateOrigin = (evt) => {
			// En mobile: origen centrado fijo.
			const isMobile = window.innerWidth < 768;
			if (isMobile) {
				el.style.transformOrigin = '50% 50%';
				return;
			}
			// En desktop: seguir el cursor para un efecto de zoom dinámico.
			if (evt && evt.clientX != null) {
				const rect = el.getBoundingClientRect();
				const xPct = ((evt.clientX - rect.left) / rect.width) * 100;
				const yPct = ((evt.clientY - rect.top) / rect.height) * 100;
				el.style.transformOrigin = `${xPct}% ${yPct}%`;
			} else {
				el.style.transformOrigin = '50% 50%';
			}
		};

		const handleMove = (e) => updateOrigin(e);
		const handleResize = () => updateOrigin();

		updateOrigin();
		window.addEventListener('mousemove', handleMove);
		window.addEventListener('resize', handleResize);
		return () => {
			window.removeEventListener('mousemove', handleMove);
			window.removeEventListener('resize', handleResize);
		};
	}, [ref]);
}
