const READY_DELAY_MS = 200;

export const waitForVideoReadyFrame = () => {
  return new Promise((resolve) => {
    window.setTimeout(resolve, READY_DELAY_MS);
  });
};

export const fetchVideoObjectUrl = async ({ videoSrc, profile, signal, onProgress }) => {
  const response = await fetch(videoSrc, {
    signal,
    cache: 'force-cache',
  });

  if (!response.ok) {
    throw new Error(`No se pudo descargar video ${profile}: ${response.status}`);
  }

  if (!response.body) {
    const buffer = await response.arrayBuffer();
    return URL.createObjectURL(new Blob([buffer], { type: 'video/mp4' }));
  }

  const totalBytes = Number(response.headers.get('content-length') || 0);
  const reader = response.body.getReader();
  const chunks = [];
  let receivedBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    chunks.push(value);
    receivedBytes += value.length;

    if (totalBytes > 0 && typeof onProgress === 'function') {
      const progress = Math.round((receivedBytes / totalBytes) * 100);
      onProgress(Math.min(progress, 99));
    }
  }

  return URL.createObjectURL(new Blob(chunks, { type: 'video/mp4' }));
};
