const MAX_BYTES = 480 * 1024;
const MAX_EDGE_PX = 1024;
const QUALITY_STEPS = [0.85, 0.75, 0.65, 0.5];

function loadImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read this image.'));
    };
    img.src = url;
  });
}

function encodeJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Could not prepare this image.'))),
      'image/jpeg',
      quality,
    );
  });
}

/**
 * Shrinks an image to a JPEG under the search service's 500 KB limit.
 * Transparent areas become white so they don't turn black.
 */
export async function prepareForSearch(source: Blob): Promise<Blob> {
  const img = await loadImage(source);
  if (!img.naturalWidth || !img.naturalHeight) {
    throw new Error('Could not read this image.');
  }
  const scale = Math.min(1, MAX_EDGE_PX / Math.max(img.naturalWidth, img.naturalHeight));
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser cannot prepare images.');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  for (const quality of QUALITY_STEPS) {
    const blob = await encodeJpeg(canvas, quality);
    if (blob.size <= MAX_BYTES) return blob;
  }
  throw new Error('This image is too detailed to send. Crop it to one item and try again.');
}
