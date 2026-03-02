import prisma from '../config/database';

// Genre → color mapping
const GENRE_COLORS: Record<string, string> = {
  'indie': '#f59e0b',      // Warm amber
  'indie-rock': '#f59e0b',
  'alt-rock': '#ef4444',   // Red
  'rock': '#dc2626',       // Deep red
  'pop': '#ec4899',        // Pink
  'electronic': '#06b6d4', // Cyan
  'edm': '#22d3ee',        // Bright cyan
  'hip-hop': '#f97316',    // Orange
  'rap': '#f97316',
  'r&b': '#8b5cf6',        // Purple
  'rnb': '#8b5cf6',
  'soul': '#a855f7',       // Light purple
  'jazz': '#3b82f6',       // Blue
  'classical': '#6366f1',  // Indigo
  'country': '#84cc16',    // Lime
  'metal': '#1f2937',      // Dark grey
  'punk': '#dc2626',       // Red
  'folk': '#65a30d',       // Green
  'ambient': '#a78bfa',    // Soft purple
  'lo-fi': '#c084fc',      // Light purple
  'dream-pop': '#f0abfc',  // Pastel pink
  'shoegaze': '#e879f9',   // Magenta
  'synthwave': '#d946ef',  // Fuchsia
  'reggae': '#16a34a',     // Green
  'latin': '#facc15',      // Yellow
  'k-pop': '#f472b6',      // Hot pink
  'j-pop': '#fb7185',      // Rose
};

const DEFAULT_COLOR = '#8b5cf6'; // Purple fallback

class AuraService {
  /**
   * Generate aura gradient colors from user's music taste
   */
  async generateAura(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { topGenres: true, energyScore: true, valenceScore: true },
    });

    if (!user) return null;

    const genres = user.topGenres.slice(0, 3);
    if (genres.length === 0) {
      const defaultAura = {
        primary: '#8b5cf6',
        secondary: '#ec4899',
        tertiary: '#06b6d4',
        gradient: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 50%, #06b6d4 100%)',
      };
      await prisma.user.update({
        where: { id: userId },
        data: { auraColors: defaultAura },
      });
      return defaultAura;
    }

    // Map genres to colors
    const colors = genres.map((genre) => {
      const normalizedGenre = genre.toLowerCase().replace(/\s+/g, '-');
      return GENRE_COLORS[normalizedGenre] || this.findClosestGenreColor(normalizedGenre);
    });

    // Adjust based on energy and valence
    const energy = user.energyScore ?? 0.5;
    const valence = user.valenceScore ?? 0.5;

    const primary = this.adjustColor(colors[0] || DEFAULT_COLOR, energy, valence);
    const secondary = this.adjustColor(colors[1] || colors[0] || DEFAULT_COLOR, energy, valence);
    const tertiary = this.adjustColor(colors[2] || colors[1] || colors[0] || DEFAULT_COLOR, energy, valence);

    const gradient = `linear-gradient(135deg, ${primary} 0%, ${secondary} 50%, ${tertiary} 100%)`;

    const aura = { primary, secondary, tertiary, gradient };

    await prisma.user.update({
      where: { id: userId },
      data: { auraColors: aura },
    });

    return aura;
  }

  private findClosestGenreColor(genre: string): string {
    // Try to find a partial match
    for (const [key, color] of Object.entries(GENRE_COLORS)) {
      if (genre.includes(key) || key.includes(genre)) {
        return color;
      }
    }
    return DEFAULT_COLOR;
  }

  private adjustColor(hexColor: string, energy: number, valence: number): string {
    // Parse hex
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);

    // Convert to HSL
    const hsl = this.rgbToHsl(r, g, b);

    // Adjust saturation based on energy (higher energy = more saturated)
    hsl.s = Math.min(100, hsl.s * (0.7 + energy * 0.6));

    // Adjust lightness based on valence (happier = brighter)
    hsl.l = Math.min(70, Math.max(30, hsl.l * (0.8 + valence * 0.4)));

    return this.hslToHex(hsl.h, hsl.s, hsl.l);
  }

  private rgbToHsl(r: number, g: number, b: number) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        case b: h = ((r - g) / d + 4) / 6; break;
      }
    }

    return { h: h * 360, s: s * 100, l: l * 100 };
  }

  private hslToHex(h: number, s: number, l: number): string {
    s /= 100; l /= 100;
    const a = s * Math.min(l, 1 - l);
    const f = (n: number) => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  }
}

export const auraService = new AuraService();
