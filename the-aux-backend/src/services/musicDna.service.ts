import prisma from '../config/database';
import { spotifyService } from './spotify.service';
import { authService } from './auth.service';
import { logger } from '../utils/logger';

interface MusicDNA {
  personality: string;
  topGenres: string[];
  energyScore: number;
  valenceScore: number;
  danceabilityScore: number;
  adventurousness: number;
  mainstreamScore: number;
  dimensions: {
    energy: number;
    mood: number;
    complexity: number;
    popularity: number;
    diversity: number;
  };
}

const PERSONALITY_TYPES = [
  { name: 'The Indie Wanderer 🌿', genres: ['indie', 'alt-rock', 'indie-rock', 'dream-pop', 'shoegaze'], energyRange: [0.3, 0.6], valenceRange: [0.3, 0.6] },
  { name: 'Pop Maximalist 💅', genres: ['pop', 'dance-pop', 'electro-pop', 'synth-pop'], energyRange: [0.6, 1.0], valenceRange: [0.5, 1.0] },
  { name: 'Sad Girl/Boy Autumn 🍂', genres: ['indie', 'folk', 'singer-songwriter', 'acoustic'], energyRange: [0.0, 0.4], valenceRange: [0.0, 0.3] },
  { name: 'Genre Hopper 🦘', genres: [], energyRange: [0.0, 1.0], valenceRange: [0.0, 1.0] },
  { name: 'Underground Oracle 🔮', genres: ['experimental', 'noise', 'avant-garde', 'art-rock'], energyRange: [0.0, 1.0], valenceRange: [0.0, 1.0] },
  { name: 'Rhythm Machine 🤖', genres: ['electronic', 'edm', 'house', 'techno', 'trance'], energyRange: [0.6, 1.0], valenceRange: [0.4, 0.8] },
  { name: 'Rock Purist 🎸', genres: ['rock', 'hard-rock', 'classic-rock', 'punk', 'metal'], energyRange: [0.6, 1.0], valenceRange: [0.2, 0.7] },
  { name: 'Chill Architect 🏗️', genres: ['ambient', 'lo-fi', 'chillwave', 'downtempo'], energyRange: [0.0, 0.4], valenceRange: [0.3, 0.6] },
  { name: 'Hip Hop Head 🎤', genres: ['hip-hop', 'rap', 'trap', 'boom-bap'], energyRange: [0.4, 0.9], valenceRange: [0.3, 0.7] },
  { name: 'Classical Soul 🎻', genres: ['classical', 'jazz', 'acoustic', 'piano', 'orchestral'], energyRange: [0.0, 0.5], valenceRange: [0.2, 0.6] },
];

class MusicDNAService {
  /**
   * Calculate user's music DNA from Spotify data
   */
  async calculateDNA(userId: string, accessToken?: string): Promise<MusicDNA> {
    // Get access token if not provided
    if (!accessToken) {
      accessToken = await authService.getSpotifyToken(userId);
    }

    // Fetch top tracks and artists from Spotify
    const [topTracks, topArtists] = await Promise.all([
      spotifyService.getTopTracks(accessToken, 'medium_term', 50).catch(() => []),
      spotifyService.getTopArtists(accessToken, 'medium_term', 30).catch(() => []),
    ]);

    // Get audio features for top tracks
    const trackIds = topTracks.map((t) => t.id);
    const audioFeatures = trackIds.length > 0
      ? await spotifyService.getAudioFeatures(trackIds, accessToken).catch(() => [])
      : [];

    // Calculate average audio features
    let avgEnergy = 0.5, avgValence = 0.5, avgDanceability = 0.5;
    let avgAcousticness = 0.5, avgTempo = 120;

    if (audioFeatures.length > 0) {
      avgEnergy = audioFeatures.reduce((sum, f) => sum + (f.energy || 0), 0) / audioFeatures.length;
      avgValence = audioFeatures.reduce((sum, f) => sum + (f.valence || 0), 0) / audioFeatures.length;
      avgDanceability = audioFeatures.reduce((sum, f) => sum + (f.danceability || 0), 0) / audioFeatures.length;
      avgAcousticness = audioFeatures.reduce((sum, f) => sum + (f.acousticness || 0), 0) / audioFeatures.length;
      avgTempo = audioFeatures.reduce((sum, f) => sum + (f.tempo || 0), 0) / audioFeatures.length;
    }

    // Extract genres from top artists
    const genreCounts: Record<string, number> = {};
    topArtists.forEach((artist) => {
      artist.genres.forEach((g) => {
        const normalized = g.toLowerCase();
        genreCounts[normalized] = (genreCounts[normalized] || 0) + 1;
      });
    });

    const topGenres = Object.entries(genreCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([genre]) => genre);

    // Calculate adventurousness (genre diversity)
    const uniqueGenres = Object.keys(genreCounts).length;
    const adventurousness = Math.min(uniqueGenres / 20, 1);

    // Calculate mainstream score (avg popularity)
    const avgPopularity = topTracks.length > 0
      ? topTracks.reduce((sum, t) => sum + (t.popularity || 50), 0) / topTracks.length
      : 50;
    const mainstreamScore = avgPopularity / 100;

    // Determine personality type
    const personality = this.determinePersonality(topGenres, avgEnergy, avgValence, adventurousness, mainstreamScore);

    // Dimensions for radar chart
    const dimensions = {
      energy: avgEnergy,
      mood: avgValence,
      complexity: avgAcousticness,
      popularity: mainstreamScore,
      diversity: adventurousness,
    };

    const dna: MusicDNA = {
      personality,
      topGenres,
      energyScore: Math.round(avgEnergy * 100) / 100,
      valenceScore: Math.round(avgValence * 100) / 100,
      danceabilityScore: Math.round(avgDanceability * 100) / 100,
      adventurousness: Math.round(adventurousness * 100) / 100,
      mainstreamScore: Math.round(mainstreamScore * 100) / 100,
      dimensions,
    };

    // Save to user profile
    await prisma.user.update({
      where: { id: userId },
      data: {
        musicPersonality: personality,
        topGenres,
        energyScore: dna.energyScore,
        valenceScore: dna.valenceScore,
        danceabilityScore: dna.danceabilityScore,
      },
    });

    return dna;
  }

  private determinePersonality(
    topGenres: string[],
    energy: number,
    valence: number,
    adventurousness: number,
    mainstreamScore: number,
  ): string {
    // Check for Genre Hopper first (very diverse)
    if (adventurousness > 0.7) {
      return 'Genre Hopper 🦘';
    }

    // Check for Underground Oracle (very niche)
    if (mainstreamScore < 0.25) {
      return 'Underground Oracle 🔮';
    }

    // Score each personality by genre match + audio feature match
    let bestMatch = PERSONALITY_TYPES[0];
    let bestScore = -1;

    for (const type of PERSONALITY_TYPES) {
      if (type.name === 'Genre Hopper 🦘' || type.name === 'Underground Oracle 🔮') continue;

      let score = 0;

      // Genre match
      const genreMatches = topGenres.filter((g) =>
        type.genres.some((tg) => g.includes(tg) || tg.includes(g))
      ).length;
      score += genreMatches * 2;

      // Energy match
      if (energy >= type.energyRange[0] && energy <= type.energyRange[1]) {
        score += 1;
      }

      // Valence match
      if (valence >= type.valenceRange[0] && valence <= type.valenceRange[1]) {
        score += 1;
      }

      if (score > bestScore) {
        bestScore = score;
        bestMatch = type;
      }
    }

    return bestMatch.name;
  }
}

export const musicDnaService = new MusicDNAService();
