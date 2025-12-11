import React, { useMemo, useState } from 'react';
import { useNavigate } from '../../../../../lib/navigation';
import './MobilePlazaSwitcher.css';
import { plazaGroups } from '../../data/plazaButtons';

// Muestra 4-5 botones fijos y un botón lateral que cicla grupos
const VISIBLE_COUNT = 4; // ajustable a 5 si deseas

const MobilePlazaSwitcher = () => {
  const navigate = useNavigate();
  const [groupIndex, setGroupIndex] = useState(0);

  const activeGroup = useMemo(() => plazaGroups[groupIndex % plazaGroups.length], [groupIndex]);
  const visibleButtons = useMemo(() => (activeGroup?.buttons || []).slice(0, VISIBLE_COUNT), [activeGroup]);

  const cycleGroup = () => setGroupIndex(i => (i + 1) % plazaGroups.length);

  const handleButtonClick = (btn) => {
    if (btn?.path) {
      navigate(btn.path);
    } else if (typeof btn?.onClick === 'function') {
      btn.onClick();
    }
  };

  return (
    <div className="mps-inline-wrapper" aria-label="Botones de plaza móviles">
      {/* Botón lateral derecho para cambiar grupo */}
      <button className="mps-inline-toggle" onClick={cycleGroup} aria-label="Cambiar grupo de plazas">
        ↻
      </button>

      {/* Grid fijo (2x2) de botones en misma posición */}
      <div className="mps-inline-grid">
        {visibleButtons.map(btn => (
          <button key={btn.id} className="mps-inline-btn" onClick={() => handleButtonClick(btn)} aria-label={btn.label}>
            <img src={btn.iconSrc} alt="" className="mps-inline-icon" loading="lazy" />
            <span className="mps-inline-label">{btn.label}</span>
          </button>
        ))}
      </div>

      {/* Etiqueta del grupo activo (opcional) */}
      <div className="mps-inline-group-title" aria-live="polite">{activeGroup?.title}</div>
    </div>
  );
};

export default MobilePlazaSwitcher;
