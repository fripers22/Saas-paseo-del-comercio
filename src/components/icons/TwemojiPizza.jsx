import React from 'react';

// Renderiza el emoji de pizza (🍕) como SVG de Twemoji desde CDN
export default function TwemojiPizza({ size = 68, title = 'Pizza' }) {
  const src = 'https://twemoji.maxcdn.com/v/latest/svg/1f355.svg';
  return (
    <img
      src={src}
      width={size}
      height={size}
      alt={title}
      aria-hidden={title ? 'false' : 'true'}
      style={{ display: 'block' }}
    />
  );
}
