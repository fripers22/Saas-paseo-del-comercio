import React from 'react';
import * as TablerIcons from '@tabler/icons-react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import styles from './StoreTags.module.css';

// Mapeo de iconos de etiquetas
const ICON_MAP = {
  'truck-delivery': TablerIcons.IconTruckDelivery,
  'truck': TablerIcons.IconTruck,
  'car': TablerIcons.IconCar,
  'bike': TablerIcons.IconBike,
  'plane': TablerIcons.IconPlane,
  'ship': TablerIcons.IconShip,
  'bus': TablerIcons.IconBus,
  'clock': TablerIcons.IconClock,
  'calendar': TablerIcons.IconCalendar,
  'tag': TablerIcons.IconTag,
  'tags': TablerIcons.IconTags,
  'discount': TablerIcons.IconDiscount,
  'percentage': TablerIcons.IconPercentage,
  'gift': TablerIcons.IconGift,
  'shopping-cart': TablerIcons.IconShoppingCart,
  'basket': TablerIcons.IconBasket,
  'shield': TablerIcons.IconShield,
  'shield-check': TablerIcons.IconShieldCheck,
  'check': TablerIcons.IconCheck,
  'circle-check': TablerIcons.IconCircleCheck,
  'star': TablerIcons.IconStar,
  'heart': TablerIcons.IconHeart,
  'phone': TablerIcons.IconPhone,
  'mail': TablerIcons.IconMail,
  'box': TablerIcons.IconBox,
};

export default function StoreTags({ tags }) {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark';

  if (!tags || tags.length === 0) return null;

  return (
    <div className={styles.container}>
      <h3 className={`${styles.title} ${isDarkMode ? styles.dark : ''}`}>
        🏷️ Etiquetas
      </h3>
      <div className={styles.tagsGrid}>
        {tags.map((etiqueta, index) => {
          const IconComponent = ICON_MAP[etiqueta.icono] || TablerIcons.IconTag;
          
          return (
            <span
              key={index}
              className={`${styles.tag} ${isDarkMode ? styles.dark : ''}`}
            >
              <IconComponent 
                size={18} 
                className={styles.tagIcon}
                style={{ 
                  color: etiqueta.color || (isDarkMode ? '#60a5fa' : '#2563eb')
                }} 
              />
              <span className={styles.tagName}>
                {etiqueta.nombre}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
