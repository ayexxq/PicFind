export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const MAX_DETAILS_LENGTH = 120;

/** Checks the declared type and size. Safe to run in the browser and on the server. */
export function validateImageMeta(type: string, size: number): string | null {
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(type)) {
    return 'That file type is not supported. Use a JPG, PNG, or WebP image.';
  }
  if (size <= 0) {
    return 'That file is empty. Choose another image.';
  }
  if (size > MAX_IMAGE_BYTES) {
    return 'That image is larger than 8 MB. Choose a smaller image or take a new screenshot.';
  }
  return null;
}

/** Checks the file's leading bytes so a renamed non-image is rejected. Server-side only. */
export function hasImageSignature(bytes: Uint8Array, type: string): boolean {
  if (type === 'image/jpeg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (type === 'image/png') {
    return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  }
  if (type === 'image/webp') {
    const head = String.fromCharCode(...bytes.slice(0, 4));
    const tag = String.fromCharCode(...bytes.slice(8, 12));
    return head === 'RIFF' && tag === 'WEBP';
  }
  return false;
}
