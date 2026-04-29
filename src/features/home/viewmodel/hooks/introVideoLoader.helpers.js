import { INTRO_VIDEO_ASSETS, INTRO_VIDEO_LOADING_CONFIG } from '../../view/config/introConfig';

const SESSION_VIDEO_TIER_KEY = 'intro_video_tier_lock';

const buildSessionTierKey = (variant = 'global') => `${SESSION_VIDEO_TIER_KEY}_${variant}`;

const getNetworkHints = () => {
  if (typeof window === 'undefined') {
    return { effectiveType: '', saveData: false };
  }

  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  return {
    effectiveType: connection?.effectiveType || '',
    saveData: Boolean(connection?.saveData),
  };
};

const getAdaptiveTimeoutMs = (profile) => {
  const baseTimeout = INTRO_VIDEO_LOADING_CONFIG.timeouts[profile];
  if (!baseTimeout) return 2000;

  const { effectiveType, saveData } = getNetworkHints();

  let multiplier = 1;
  if (effectiveType === '4g') multiplier = 0.85;
  if (effectiveType === '3g') multiplier = 0.65;
  if (effectiveType === '2g' || effectiveType === 'slow-2g') multiplier = 0.5;
  if (saveData) multiplier = Math.min(multiplier, 0.55);

  const minimumByProfile = {
    ultra: 1200,
    high: 1000,
    low: 800,
  };

  const adaptiveTimeout = Math.round(baseTimeout * multiplier);
  return Math.max(adaptiveTimeout, minimumByProfile[profile] || 800);
};

const shouldSkipVideosForExtremeNetwork = (variant = 'global') => {
  if (variant !== 'mobile') {
    return false;
  }

  const { effectiveType, saveData } = getNetworkHints();
  const isVerySlowNetwork = effectiveType === '2g' || effectiveType === 'slow-2g';
  return isVerySlowNetwork && saveData;
};

const getRecommendedStartIndex = () => {
  const { effectiveType, saveData } = getNetworkHints();

  if (saveData) return 2;
  if (effectiveType === '2g' || effectiveType === 'slow-2g') return 2;
  if (effectiveType === '3g') return 1;
  return 0;
};

const VIDEO_LOADING_MESSAGES = {
  ultra: 'Preparando experiencia premium...',
  high: 'Ajustando calidad para entrar mas rapido...',
  low: 'Optimizando carga para red lenta...',
};

export const buildIntroVideoCandidates = (isMobile) => {
  const variant = isMobile ? 'mobile' : 'desktop';

  return ['ultra', 'high', 'low'].map((profile) => ({
    profile,
    src: INTRO_VIDEO_ASSETS[profile][variant],
    timeoutMs: getAdaptiveTimeoutMs(profile),
  }));
};

export const getNextAttemptIndex = (
  attemptIndex,
  totalCandidates
) => {
  return attemptIndex < totalCandidates - 1 ? attemptIndex + 1 : totalCandidates;
};

export const getVideoLoadingMessage = (profile) => {
  return VIDEO_LOADING_MESSAGES[profile] || 'Preparando experiencia...';
};

export const getInitialAttemptIndex = (candidates, variant = 'global') => {
  if (typeof window === 'undefined') return 0;

  // Regla de salto directo: en red extrema con ahorro de datos,
  // evitamos intentos de video y mostramos fallback de imagenes.
  if (shouldSkipVideosForExtremeNetwork(variant)) {
    return candidates.length;
  }

  const lockKey = buildSessionTierKey(variant);
  const lockedTier =
    window.sessionStorage.getItem(lockKey) || window.sessionStorage.getItem(SESSION_VIDEO_TIER_KEY);
  if (lockedTier) {
    if (lockedTier === 'images') return candidates.length;

    const index = candidates.findIndex((candidate) => candidate.profile === lockedTier);
    if (index >= 0) {
      return index;
    }
  }

  const smartStart = getRecommendedStartIndex();
  return smartStart;
};

export const persistTierByIndex = (candidates, index, variant = 'global') => {
  if (typeof window === 'undefined') return;

  const nextTier = index >= candidates.length ? 'images' : candidates[index].profile;
  window.sessionStorage.setItem(buildSessionTierKey(variant), nextTier);
  if (variant === 'global') {
    window.sessionStorage.setItem(SESSION_VIDEO_TIER_KEY, nextTier);
  }
};

export const persistTierByProfile = (profile, variant = 'global') => {
  if (typeof window === 'undefined') return;
  if (!profile) return;

  window.sessionStorage.setItem(buildSessionTierKey(variant), profile);
  if (variant === 'global') {
    window.sessionStorage.setItem(SESSION_VIDEO_TIER_KEY, profile);
  }
};
