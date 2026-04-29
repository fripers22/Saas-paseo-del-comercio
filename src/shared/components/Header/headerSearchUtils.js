import { buildImageUrl } from '../../utils/imageTransform';

export const SEARCH_HISTORY_KEY = 'search_history';
export const VIEWED_PRODUCTS_KEY = 'viewed_products';

export const resolveImageSrc = (value) => {
  if (!value) return '';
  if (typeof value === 'string') return buildImageUrl(value, 'medium');
  if (typeof value === 'object') {
    const candidate = value.url_thumb || value.url_medium || value.url_large || value.url_imagen || '';
    return candidate ? buildImageUrl(candidate, 'medium') : '';
  }
  return '';
};

export const getStoredSearchData = () => {
  const history = JSON.parse(localStorage.getItem(SEARCH_HISTORY_KEY)) || [];
  const viewed = JSON.parse(localStorage.getItem(VIEWED_PRODUCTS_KEY)) || [];

  return {
    history: history.slice(0, 4),
    viewed: viewed.slice(0, 4)
  };
};

export const saveSearchQuery = (query) => {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const history = JSON.parse(localStorage.getItem(SEARCH_HISTORY_KEY)) || [];
  const updated = [trimmed, ...history.filter((item) => item !== trimmed)].slice(0, 4);

  localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updated));
  return updated;
};

export const navigateWithTransition = ({ onNavigate, navigate, path, closeMenu }) => {
  if (typeof closeMenu === 'function') closeMenu(false);

  if (onNavigate) {
    onNavigate();
    setTimeout(() => {
      window.location.href = path;
    }, 150);
    return;
  }

  navigate(path);
};
