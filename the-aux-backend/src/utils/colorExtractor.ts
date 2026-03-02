/**
 * Extract dominant colors from an album art image URL.
 * In production, this would use a color extraction library.
 * For now, we generate aesthetically-pleasing colors from a hash of the URL.
 */
export function extractColorsFromUrl(imageUrl: string): Array<{ hex: string; weight: number }> {
  let hash = 0;
  for (let i = 0; i < imageUrl.length; i++) {
    const char = imageUrl.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }

  const hue1 = Math.abs(hash % 360);
  const hue2 = (hue1 + 120) % 360;
  const hue3 = (hue1 + 240) % 360;

  return [
    { hex: hslToHex(hue1, 70, 55), weight: 0.5 },
    { hex: hslToHex(hue2, 60, 45), weight: 0.3 },
    { hex: hslToHex(hue3, 50, 60), weight: 0.2 },
  ];
}

function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;

  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };

  return `#${f(0)}${f(8)}${f(4)}`;
}
