export function formatPriceCOP(price) {
  const formatted = new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
  return `$${formatted} COP`;
}

export function extractPhoneNumber(phoneValue) {
  if (!phoneValue) return '';

  let phoneStr = phoneValue;
  if (typeof phoneValue === 'object' && phoneValue.url_imagen) {
    phoneStr = String(phoneValue.url_imagen);
  } else if (typeof phoneValue !== 'string') {
    phoneStr = String(phoneValue || '');
  }

  if (phoneStr.includes('wa.me/')) {
    const match = phoneStr.match(/wa\.me\/([^?]+)/);
    if (match && match[1]) {
      const number = match[1].replace(/\D/g, '');
      return number.startsWith('+') ? number : `+${number}`;
    }
  }

  const cleanedNumber = phoneStr.replace(/\D/g, '');
  return cleanedNumber.startsWith('+') ? cleanedNumber : `+${cleanedNumber}`;
}

export function buildWhatsAppUrl(phone, message) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildInstagramUrl(instagram) {
  return `https://instagram.com/${instagram.replace('@', '')}`;
}

export function buildFacebookUrl(facebook) {
  return facebook.startsWith('http') ? facebook : `https://facebook.com/${facebook}`;
}

export function buildProductShareUrl(productId) {
  return `${window.location.origin}/producto/${productId}`;
}