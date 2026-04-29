import { useCallback, useEffect, useMemo, useState } from 'react';
import { INTRO_VIDEO_ASSETS } from '../../view/config/introConfig';
import {
  buildIntroVideoCandidates,
  getInitialAttemptIndex,
  getNextAttemptIndex,
  persistTierByIndex,
  persistTierByProfile,
} from './introVideoLoader.helpers';
import { fetchVideoObjectUrl, waitForVideoReadyFrame } from './introVideoFetch.helpers';

export const useIntroVideoLoader = (isMobile) => {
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

  const markVideoError = useCallback(() => {
    setAttemptIndex((currentIndex) => {
      const nextIndex = getNextAttemptIndex(currentIndex, videoCandidates.length);
      persistTierByIndex(videoCandidates, nextIndex, tierVariant);
      return nextIndex;
    });
  }, [tierVariant, videoCandidates]);

  useEffect(() => {
    setAttemptIndex(getInitialAttemptIndex(videoCandidates, tierVariant));
  }, [tierVariant, videoCandidates]);

  useEffect(() => {
    if (!currentVideo) {
      setIsVideoReady(false);
      setVideoLoadingProgress(0);
      setVideoPlaybackSrc('');
      return undefined;
    }

    let isMounted = true;
    let didTimeout = false;
    let objectUrl = '';
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => {
      didTimeout = true;
      controller.abort();
    }, currentVideo.timeoutMs);

    setIsVideoReady(false);
    setVideoLoadingProgress(0);
    setVideoPlaybackSrc('');

    const preloadVideo = async () => {
      try {
        objectUrl = await fetchVideoObjectUrl({
          videoSrc,
          profile: currentVideo.profile,
          signal: controller.signal,
          onProgress: (progress) => {
            if (!isMounted) return;
            setVideoLoadingProgress(progress);
          },
        });

        if (!isMounted) return;
        window.clearTimeout(timeoutId);
        setVideoPlaybackSrc(objectUrl);
        setVideoLoadingProgress(100);
        persistTierByProfile(currentVideo.profile, tierVariant);

        // Delay breve para evitar mostrar el medio antes de su primer frame estable.
        await waitForVideoReadyFrame();

        if (!isMounted) return;
        setIsVideoReady(true);
      } catch (error) {
        if (!isMounted) return;
        if (didTimeout) {
          markVideoError();
          return;
        }
        if (controller.signal.aborted) return;
        markVideoError();
      }
    };
    preloadVideo();

    return () => {
      isMounted = false;
      window.clearTimeout(timeoutId);
      controller.abort();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [currentVideo, markVideoError, tierVariant, videoSrc]);

  return {
    introMode,
    activeVideoProfile: currentVideo?.profile ?? null,
    videoSrc,
    videoPlaybackSrc,
    posterSrc,
    isVideoReady,
    videoLoadingProgress,
    markVideoError,
  };
};
