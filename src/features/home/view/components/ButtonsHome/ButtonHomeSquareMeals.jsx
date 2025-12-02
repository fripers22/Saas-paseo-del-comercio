import React from 'react';
import AttentionButton from './AttentionButton';

export default function AttentionButtonSolo({
  label = '',
  position = 'bottom-left',
  onClick,
  iconSrc = '/assets/IconsButtonsHome/computadora.avif',
  className = '',
}) {
  return (
    <AttentionButton
      label={label}
      position={position}
      absolute={true}
      icon={<img src={iconSrc} width={48} height={48} alt={label || 'Computadora'} style={{ display: 'block' }} />}
      onClick={onClick}
      className={className}
    />
  );
}
