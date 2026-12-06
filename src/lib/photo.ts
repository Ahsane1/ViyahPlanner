/** Shrinks a photo to a small JPEG data URL so a handful fit in localStorage. A real backend would upload the original. */
export async function shrink(file: File, max = 640, quality = 0.62): Promise<string> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  const context = c.getContext('2d');
  if (!context) { bmp.close(); throw new Error('Canvas unavailable'); }
  context.fillStyle = '#ffffff'; context.fillRect(0, 0, c.width, c.height);
  context.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return c.toDataURL('image/jpeg', quality);
}
