// Storybook coerces bare numbers and drops decimal strings with units from shared URLs.
export const iconSizes = [12, 16, 20, 24, 32, 40, 48, 64];
export const iconStrokes = [0.5, 1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4].map((width) => ({
  title: `${width}px`,
  value: `${width}px`.replace(".", "_"),
  width,
}));
