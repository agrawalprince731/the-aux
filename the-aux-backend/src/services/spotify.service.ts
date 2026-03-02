import { spotifyConfig } from '../config/spotify';
import { SpotifyTokens, SpotifyUser, SpotifyTrack, SpotifyAlbum, SpotifyArtist, SpotifyAudioFeatures, SpotifySearchResults, SpotifyCurrentlyPlaying } from '../types/spotify.types';
import { logger } from '../utils/logger';

class SpotifyService {
  private baseUrl = spotifyConfig.apiBase;

  /**
   * Build the Spotify authorization URL
   */
  getAuthUrl(state?: string): string {
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: spotifyConfig.clientId,
      scope: spotifyConfig.scopes.join(' '),
      redirect_uri: spotifyConfig.redirectUri,
      ...(state && { state }),
    });
    return `${spotifyConfig.authUrl}?${params.toString()}`;
  }

  /**
   * Exchange authorization code for tokens
   */
  async exchangeCode(code: string): Promise<SpotifyTokens> {
    const response = await fetch(spotifyConfig.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${Buffer.from(`${spotifyConfig.clientId}:${spotifyConfig.clientSecret}`).toString('base64')}`,
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: spotifyConfig.redirectUri,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      logger.error('Spotify token exchange failed:', error);
      throw new Error('Failed to exchange Spotify authorization code');
    }

    return response.json() as Promise<SpotifyTokens>;
  }

  /**
   * Refresh an access token
   */
  async refreshToken(refreshToken: string): Promise<SpotifyTokens> {
    const response = await fetch(spotifyConfig.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${Buffer.from(`${spotifyConfig.clientId}:${spotifyConfig.clientSecret}`).toString('base64')}`,
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      logger.error('Spotify token refresh failed:', error);
      throw new Error('Failed to refresh Spotify token');
    }

    return response.json() as Promise<SpotifyTokens>;
  }

  /**
   * Make authenticated request to Spotify API
   */
  private async spotifyFetch<T>(endpoint: string, accessToken: string, options?: RequestInit): Promise<T> {
    const url = endpoint.startsWith('http') ? endpoint : `${this.baseUrl}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      logger.error(`Spotify API error [${response.status}] ${endpoint}:`, error);
      throw new Error(`Spotify API error: ${response.status}`);
    }

    if (response.status === 204) return {} as T;
    return response.json() as Promise<T>;
  }

  // ==================== USER DATA ====================

  async getCurrentUser(accessToken: string): Promise<SpotifyUser> {
    return this.spotifyFetch<SpotifyUser>('/me', accessToken);
  }

  async getTopArtists(accessToken: string, timeRange = 'medium_term', limit = 20): Promise<SpotifyArtist[]> {
    const data = await this.spotifyFetch<{ items: SpotifyArtist[] }>(
      `/me/top/artists?time_range=${timeRange}&limit=${limit}`,
      accessToken
    );
    return data.items;
  }

  async getTopTracks(accessToken: string, timeRange = 'medium_term', limit = 20): Promise<SpotifyTrack[]> {
    const data = await this.spotifyFetch<{ items: SpotifyTrack[] }>(
      `/me/top/tracks?time_range=${timeRange}&limit=${limit}`,
      accessToken
    );
    return data.items;
  }

  async getCurrentlyPlaying(accessToken: string): Promise<SpotifyCurrentlyPlaying | null> {
    try {
      const data = await this.spotifyFetch<SpotifyCurrentlyPlaying>(
        '/me/player/currently-playing',
        accessToken
      );
      return data;
    } catch {
      return null;
    }
  }

  async getRecentlyPlayed(accessToken: string, limit = 20): Promise<SpotifyTrack[]> {
    const data = await this.spotifyFetch<{ items: Array<{ track: SpotifyTrack }> }>(
      `/me/player/recently-played?limit=${limit}`,
      accessToken
    );
    return data.items.map((item) => item.track);
  }

  async getSavedAlbums(accessToken: string, limit = 20): Promise<SpotifyAlbum[]> {
    const data = await this.spotifyFetch<{ items: Array<{ album: SpotifyAlbum }> }>(
      `/me/albums?limit=${limit}`,
      accessToken
    );
    return data.items.map((item) => item.album);
  }

  // ==================== CATALOG ====================

  async search(query: string, type: string, accessToken: string, limit = 20): Promise<SpotifySearchResults> {
    return this.spotifyFetch<SpotifySearchResults>(
      `/search?q=${encodeURIComponent(query)}&type=${type}&limit=${limit}`,
      accessToken
    );
  }

  async getTrack(spotifyId: string, accessToken: string): Promise<SpotifyTrack> {
    return this.spotifyFetch<SpotifyTrack>(`/tracks/${spotifyId}`, accessToken);
  }

  async getAlbum(spotifyId: string, accessToken: string): Promise<SpotifyAlbum> {
    return this.spotifyFetch<SpotifyAlbum>(`/albums/${spotifyId}`, accessToken);
  }

  async getArtist(spotifyId: string, accessToken: string): Promise<SpotifyArtist> {
    return this.spotifyFetch<SpotifyArtist>(`/artists/${spotifyId}`, accessToken);
  }

  async getAudioFeatures(trackIds: string[], accessToken: string): Promise<SpotifyAudioFeatures[]> {
    if (trackIds.length === 0) return [];
    const ids = trackIds.slice(0, 100).join(',');
    const data = await this.spotifyFetch<{ audio_features: SpotifyAudioFeatures[] }>(
      `/audio-features?ids=${ids}`,
      accessToken
    );
    return data.audio_features.filter(Boolean);
  }

  async getRecommendations(seedTracks: string[], accessToken: string, limit = 20): Promise<SpotifyTrack[]> {
    const seeds = seedTracks.slice(0, 5).join(',');
    const data = await this.spotifyFetch<{ tracks: SpotifyTrack[] }>(
      `/recommendations?seed_tracks=${seeds}&limit=${limit}`,
      accessToken
    );
    return data.tracks;
  }
}

export const spotifyService = new SpotifyService();
