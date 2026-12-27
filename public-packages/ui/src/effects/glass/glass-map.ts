/** Red and green encode the horizontal and vertical offsets for feDisplacementMap.
 * The centre is neutral. Only pixels close to the rounded edge sample further in. */
export function glassMap(width: number, height: number, radius: number) {
  const canvas = document.createElement("canvas");
  // Half resolution is enough for the smooth falloff. Bound memory on large panels.
  const ratio = Math.min(0.5, 1024 / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * ratio));
  canvas.height = Math.max(1, Math.round(height * ratio));
  const context = canvas.getContext("2d");
  if (!context) return;

  const image = context.createImageData(canvas.width, canvas.height);
  const rim = Math.min(width / 2, height / 2, Math.max(6, Math.min(16, radius)));
  const inset = Math.max(radius, rim);
  for (let y = 0; y < canvas.height; y++) {
    const py = ((y + 0.5) / canvas.height - 0.5) * height;
    for (let x = 0; x < canvas.width; x++) {
      const px = ((x + 0.5) / canvas.width - 0.5) * width;
      const i = (y * canvas.width + x) * 4;
      image.data[i + 3] = 255;
      if (Math.abs(px) < width / 2 - inset && Math.abs(py) < height / 2 - inset) {
        image.data[i] = 128;
        image.data[i + 1] = 128;
        continue;
      }
      // Distance and outward normal of a rounded rectangle, in CSS pixels.
      const dx = Math.abs(px) - width / 2 + radius;
      const dy = Math.abs(py) - height / 2 + radius;
      const corner = Math.hypot(Math.max(dx, 0), Math.max(dy, 0));
      const depth = radius - corner - Math.min(0, Math.max(dx, dy));
      const strength = 127.5 * (1 - Math.min(rim, Math.max(0, depth)) / rim) ** 2;
      const nx = corner ? Math.max(dx, 0) / corner : Number(dx > dy);
      const ny = corner ? Math.max(dy, 0) / corner : Number(dx <= dy);
      image.data[i] = 127.5 - Math.sign(px) * nx * strength;
      image.data[i + 1] = 127.5 - Math.sign(py) * ny * strength;
    }
  }
  context.putImageData(image, 0, 0);
  return { href: canvas.toDataURL(), rim };
}
