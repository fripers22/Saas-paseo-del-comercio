const PLATFORM_BASE_URLS = {
  instagram: 'https://instagram.com/',
  facebook: 'https://facebook.com/',
  tiktok: 'https://tiktok.com/@',
  youtube: 'https://youtube.com/',
  linkedin: 'https://linkedin.com/in/'
};

const WHATSAPP_PHONE_PATTERN = /^\+[\d\s\-()]+$/;

export function convertToValidSocialUrl(inputValue, platform) {
  if (!inputValue || typeof inputValue !== 'string') return null;

  const trimmedValue = inputValue.trim();
  if (!trimmedValue) return null;

  if (/^https?:\/\/.+/i.test(trimmedValue)) {
    return trimmedValue;
  }

  const baseUrl = PLATFORM_BASE_URLS[String(platform || '').toLowerCase()];
  if (!baseUrl) return null;

  return `${baseUrl}${trimmedValue}`;
}

export function normalizeSocialLinksInput(socialLinks) {
  if (!socialLinks || typeof socialLinks !== 'object') return null;

  const normalized = {};

  Object.entries(socialLinks).forEach(([platform, value]) => {
    if (!value) return;

    if (platform === 'whatsapp') {
      normalized[platform] = String(value).trim();
      return;
    }

    const normalizedUrl = convertToValidSocialUrl(String(value), platform);
    if (normalizedUrl) {
      normalized[platform] = normalizedUrl;
    }
  });

  return Object.keys(normalized).length > 0 ? normalized : null;
}

export function validateSocialLinksInput(socialLinks) {
  if (!socialLinks || typeof socialLinks !== 'object') {
    return { valid: true };
  }

  for (const [platform, value] of Object.entries(socialLinks)) {
    if (!value) continue;

    const isHttpUrl = /^https?:\/\/.+/i.test(String(value));

    if (platform === 'whatsapp') {
      const isPhoneFormat = WHATSAPP_PHONE_PATTERN.test(String(value));
      if (!isHttpUrl && !isPhoneFormat) {
        return { valid: false, field: platform };
      }
      continue;
    }

    if (!isHttpUrl) {
      return { valid: false, field: platform };
    }
  }

  return { valid: true };
}
