import React, { useMemo, useState } from 'react';
import AttentionButton from './AttentionButton';
import MiniInfoCard from '../ModalsHome/MiniInfoCard';

export default function AttentionButtonWithPopover({
  label = '',
  position = 'bottom-center',
  placement = 'right',
  onClick,
}) {
  const [hover, setHover] = useState(false);
  const storeCount = useMemo(() => Math.floor(Math.random() * 12) + 4, []); // 4-15
  const floorNumber = useMemo(() => Math.floor(Math.random() * 3) + 1, []); // 1-3

  return (
    <div
      style={{ position: 'absolute', zIndex: 24 }}
      className={`attention-wrapper-${position}`}
    >
      <AttentionButton
        label={label}
        position={position}
        absolute={false}
        icon={<img src="/assets/IconsButtonsHome/pizza.svg" width={68} height={68} alt="Pizza" style={{display:'block'}} />}
        onClick={onClick}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onFocus={() => setHover(true)}
        onBlur={() => setHover(false)}
        className=""
      />
      <MiniInfoCard
        title={label}
        storeCount={storeCount}
        floorNumber={floorNumber}
        placement={placement}
        visible={hover}
      />
    </div>
  );
}
