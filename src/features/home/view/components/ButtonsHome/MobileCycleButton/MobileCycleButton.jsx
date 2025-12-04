import React from 'react';
import './MobileCycleButton.css';

const MobileCycleButton = ({ onClick }) => {
  return (
    <button className="mcb-toggle" onClick={onClick} aria-label="Cambiar grupo de plazas">
      ↻
    </button>
  );
};

export default MobileCycleButton;
