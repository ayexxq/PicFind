'use client';

import { useRef, type PointerEvent as ReactPointerEvent } from 'react';

export interface CropRect {
  /** All values are fractions of the image size, from 0 to 1. */
  x: number;
  y: number;
  w: number;
  h: number;
}

const MIN_SIZE = 0.05;
const MAX_EDGE_PX = 1600;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function rectFromPoints(ax: number, ay: number, bx: number, by: number): CropRect {
  return { x: Math.min(ax, bx), y: Math.min(ay, by), w: Math.abs(bx - ax), h: Math.abs(by - ay) };
}

interface Props {
  src: string;
  rect: CropRect | null;
  onChange: (rect: CropRect | null) => void;
}

/** Drag across the image to choose one item. Dragging a new area replaces the old one. */
export default function CropEditor({ src, rect, onChange }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const startRef = useRef<{ x: number; y: number } | null>(null);

  function pointFor(event: ReactPointerEvent<HTMLDivElement>) {
    const el = boxRef.current;
    if (!el) return null;
    const box = el.getBoundingClientRect();
    if (box.width === 0 || box.height === 0) return null;
    return {
      x: clamp((event.clientX - box.left) / box.width, 0, 1),
      y: clamp((event.clientY - box.top) / box.height, 0, 1),
    };
  }

  function handleDown(event: ReactPointerEvent<HTMLDivElement>) {
    const point = pointFor(event);
    if (!point) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    startRef.current = point;
    onChange({ x: point.x, y: point.y, w: 0, h: 0 });
  }

  function handleMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!startRef.current) return;
    const point = pointFor(event);
    if (!point) return;
    onChange(rectFromPoints(startRef.current.x, startRef.current.y, point.x, point.y));
  }

  function handleUp() {
    startRef.current = null;
    if (rect && (rect.w < MIN_SIZE || rect.h < MIN_SIZE)) {
      onChange(null);
    }
  }

  const showOverlay = rect !== null && rect.w > 0 && rect.h > 0;

  return (
    <div
      ref={boxRef}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
      className="relative touch-none select-none overflow-hidden rounded-2xl bg-line cursor-crosshair"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="Your uploaded image. Drag across it to crop around one item." draggable={false} className="block h-auto w-full" />
      {showOverlay && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute border-2 border-white"
          style={{
            left: `${rect.x * 100}%`,
            top: `${rect.y * 100}%`,
            width: `${rect.w * 100}%`,
            height: `${rect.h * 100}%`,
            boxShadow: '0 0 0 9999px rgba(31, 29, 26, 0.55)',
          }}
        />
      )}
    </div>
  );
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load the image.'));
    img.src = src;
  });
}

/** Produces a JPEG of the chosen area, scaled down so the upload stays small. */
export async function cropImage(src: string, rect: CropRect): Promise<Blob> {
  const img = await loadImage(src);
  const { naturalWidth, naturalHeight } = img;
  if (!naturalWidth || !naturalHeight) throw new Error('The image has no readable size.');

  const sx = clamp(Math.round(rect.x * naturalWidth), 0, naturalWidth - 1);
  const sy = clamp(Math.round(rect.y * naturalHeight), 0, naturalHeight - 1);
  const sw = Math.max(1, Math.min(Math.round(rect.w * naturalWidth), naturalWidth - sx));
  const sh = Math.max(1, Math.min(Math.round(rect.h * naturalHeight), naturalHeight - sy));

  const scale = Math.min(1, MAX_EDGE_PX / Math.max(sw, sh));
  const outW = Math.max(1, Math.round(sw * scale));
  const outH = Math.max(1, Math.round(sh * scale));

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser cannot crop images.');
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Could not export the crop.'))),
      'image/jpeg',
      0.9,
    );
  });
}
