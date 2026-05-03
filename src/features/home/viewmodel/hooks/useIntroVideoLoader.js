import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { INTRO_VIDEO_ASSETS } from '../../view/config/introConfig';
import {
  buildIntroVideoCandidates,
  getInitialAttemptIndex,
  getNextAttemptIndex,
  persistTierByIndex,
  persistTierByProfile,
} from './introVideoLoader.helpers';

export const useIntroVideoLoader = (isMobile) => {
  const readyTimeoutRef = useRef(null);
  const [attemptIndex, setAttemptIndex] = useState(0);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [videoLoadingProgress, setVideoLoadingProgress] = useState(0);
  const [videoPlaybackSrc, setVideoPlaybackSrc] = useState('');
  const videoCandidates = useMemo(() => buildIntroVideoCandidates(isMobile), [isMobile]);
  const tierVariant = isMobile ? 'mobile' : 'desktop';

  const currentVideo = videoCandidates[attemptIndex] ?? null; const videoSrc = currentVideo?.src ?? '';

  const posterSrc = useMemo(
    () => (isMobile ? INTRO_VIDEO_ASSETS.posters.mobile : INTRO_VIDEO_ASSETS.posters.desktop),
    [isMobile]
  );

  const introMode = currentVideo ? `video-${currentVideo.profile}` : 'images';

  const clearReadyTimeout = useCallback(() => {
    if (readyTimeoutRef.current) {
      window.clearTimeout(readyTimeoutRef.current);
      readyTimeoutRef.current = null;
    }
  }, []);

  const markVideoError = useCallback(() => {
    clearReadyTimeout();
    setAttemptIndex((currentIndex) => {
      const nextIndex = getNextAttemptIndex(currentIndex, videoCandidates.length);
      persistTierByIndex(videoCandidates, nextIndex, tierVariant);
      return nextIndex;
    });
  }, [clearReadyTimeout, tierVariant, videoCandidates]);

  const markVideoReady = useCallback(() => {
    if (!currentVideo) return;

    clearReadyTimeout();
    persistTierByProfile(currentVideo.profile, tierVariant);
    setVideoLoadingProgress(100);
    setIsVideoReady((current) => (current ? current : true));
  }, [clearReadyTimeout, currentVideo, tierVariant]);

  useEffect(() => {
    setAttemptIndex(getInitialAttemptIndex(videoCandidates, tierVariant));
  }, [tierVariant, videoCandidates]);

  useEffect(() => {
    if (!currentVideo) {
      clearReadyTimeout();
      setIsVideoReady(false);
      setVideoLoadingProgress(0);
      setVideoPlaybackSrc('');
      return undefined;
    }

    clearReadyTimeout();
    setIsVideoReady(false);
    setVideoLoadingProgress(35);
    setVideoPlaybackSrc(videoSrc);

    readyTimeoutRef.current = window.setTimeout(() => {
      markVideoError();
    }, currentVideo.timeoutMs);

    return () => {
      clearReadyTimeout();
    };
  }, [clearReadyTimeout, currentVideo, markVideoError, videoSrc]);

  return {
    introMode,
    activeVideoProfile: currentVideo?.profile ?? null,
    videoSrc,
    videoPlaybackSrc,
    posterSrc,
    isVideoReady,
    videoLoadingProgress,
    markVideoReady,
    markVideoError,
  };
};
