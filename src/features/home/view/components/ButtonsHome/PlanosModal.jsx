import React, { useState, useEffect } from "react";
import PlanoInteractiveButton from "./PlanoInteractiveButton";
import "./PlanosModal.css";

export default function PlanosModal({ open, onClose, plazaHandlers = {} }) {
  const [groupIndex, setGroupIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  // Detectar móvil
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const mq = window.matchMedia('(max-width: 768px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  if (!open) return null;

  // Todas las plazas con sus configuraciones
  const allPlazasConfig = [
    { 
      id: 'plaza-comidas', 
      label: 'Comidas', 
      iconSrc: '/assets/IconsButtonsHome/pizza.svg',
      onClick: plazaHandlers.handleFoodClick,
      desktopPosition: { left: '57%', top: '75%' },
      mobilePosition: { left: '66%', top: '66%' }
    },
    { 
      id: 'plaza-ropa', 
      label: 'Ropa', 
      iconSrc: '/assets/IconsButtonsHome/ropa.avif',
      onClick: plazaHandlers.handleFoodClick,
      desktopPosition: { left: '43%', top: '75%' },
      mobilePosition: { left: '35%', top: '66%' }
    },
    { 
      id: 'plaza-vehiculos', 
      label: 'Vehículos', 
      iconSrc: '/assets/IconsButtonsHome/concesionario.avif',
      onClick: plazaHandlers.handleFoodClick,
      desktopPosition: { left: '50%', top: '17%' },
      mobilePosition: { left: '50%', top: '30%' }
    },
    { 
      id: 'plaza-hogar', 
      label: 'Hogar', 
      iconSrc: '/assets/IconsButtonsHome/muebles.avif',
      onClick: plazaHandlers.handleFoodClick,
      desktopPosition: { left: '64%', top: '48%' },
      mobilePosition: { left: '82%', top: '49%' }
    },
    { 
      id: 'plaza-tecnologia', 
      label: 'Tecnología', 
      iconSrc: '/assets/IconsButtonsHome/computadora.avif',
      onClick: plazaHandlers.handleTechnologyClick,
      desktopPosition: { left: '36%', top: '48%' },
      mobilePosition: { left: '19%', top: '49%' }
    },
    // Grupo 2 - usando las mismas posiciones fijas que grupo 1
    { 
      id: 'plaza-servicios', 
      label: 'Servicios', 
      iconSrc: '/assets/IconsButtonsHome/llave.avif',
      onClick: plazaHandlers.handleFoodClick,
      desktopPosition: { left: '57%', top: '75%' },
      mobilePosition: { left: '66%', top: '66%' }
    },
    { 
      id: 'plaza-belleza', 
      label: 'Belleza', 
      iconSrc: '/assets/IconsButtonsHome/esmalte.avif',
      onClick: plazaHandlers.handleFoodClick,
      desktopPosition: { left: '43%', top: '75%' },
      mobilePosition: { left: '35%', top: '66%' }
    },
    { 
      id: 'plaza-medicina', 
      label: 'Medicina', 
      iconSrc: '/assets/IconsButtonsHome/medicina.avif',
      onClick: plazaHandlers.handleFoodClick,
      desktopPosition: { left: '50%', top: '17%' },
      mobilePosition: { left: '50%', top: '30%' }
    },
    { 
      id: 'plaza-juguetes', 
      label: 'Juguetes', 
      iconSrc: '/assets/IconsButtonsHome/juguetes.avif',
      onClick: plazaHandlers.handleFoodClick,
      desktopPosition: { left: '64%', top: '48%' },
      mobilePosition: { left: '82%', top: '49%' }
    },
  ];

  const GROUP_SIZE = 5;
  const groupsCount = Math.ceil(allPlazasConfig.length / GROUP_SIZE);
  
  // Posiciones fijas para los 5 botones (basadas en el Grupo 1)
  const fixedPositions = [
    { desktop: { left: '57%', top: '75%' }, mobile: { left: '66%', top: '66%' } },
    { desktop: { left: '43%', top: '75%' }, mobile: { left: '35%', top: '66%' } },
    { desktop: { left: '50%', top: '17%' }, mobile: { left: '50%', top: '30%' } },
    { desktop: { left: '64%', top: '48%' }, mobile: { left: '82%', top: '49%' } },
    { desktop: { left: '36%', top: '48%' }, mobile: { left: '19%', top: '49%' } },
  ];
  
  // Obtener el grupo actual de botones y rellenar con espacios vacíos si faltan
  const currentGroupPlazas = allPlazasConfig.slice(groupIndex * GROUP_SIZE, groupIndex * GROUP_SIZE + GROUP_SIZE);
  const currentGroupButtons = fixedPositions.map((pos, idx) => {
    const plaza = currentGroupPlazas[idx];
    if (plaza) {
      return {
        ...plaza,
        position: isMobile ? plaza.mobilePosition : plaza.desktopPosition
      };
    } else {
      // Botón vacío sin funcionalidad
      return {
        id: `empty-${groupIndex}-${idx}`,
        label: '',
        iconSrc: '', // Sin icono
        onClick: null, // Sin funcionalidad
        position: isMobile ? pos.mobile : pos.desktop,
        isEmpty: true
      };
    }
  });

  const cycleGroup = () => setGroupIndex(i => (i + 1) % groupsCount);

  return (
    <div className="planos-root" role="dialog" aria-modal="true">
      <div className="planos-overlay" onClick={onClose} aria-hidden="true" />
      <div className="planos-container">
        <button className="planos-close" onClick={onClose} aria-label="Cerrar">×</button>

        <div className="planos-content">
          <main className="planos-view">
            <img src="/assets/IconsButtonsHome/plano1.avif" alt="Plano arquitectónico" className="planos-image" />
            
            {/* Botones interactivos del grupo actual */}
            {currentGroupButtons.map(button => (
              <PlanoInteractiveButton
                key={button.id}
                id={button.id}
                label={button.label}
                iconSrc={button.iconSrc}
                onClick={button.onClick}
                position={button.position}
                isEmpty={button.isEmpty}
              />
            ))}
          </main>
          
          <div className="planos-selector">
            {Array.from({ length: groupsCount }).map((_, idx) => (
              <button
                key={idx}
                className={`planos-circle ${groupIndex === idx ? "active" : ""}`}
                onClick={() => setGroupIndex(idx)}
                aria-label={`Ver grupo ${idx + 1}`}
              >{idx + 1}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
