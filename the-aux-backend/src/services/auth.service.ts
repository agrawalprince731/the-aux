import prisma from '../config/database';
import { spotifyService } from './spotify.service';
import { generateTokens } from '../middleware/auth';
import { encrypt, decrypt, generateUsername } from '../utils/helpers';
import { musicDnaService } from './musicDna.service';
import { auraService } from './aura.service';
import { UnauthorizedError } from '../utils/errors';
import { logger } from '../utils/logger';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

class AuthService {
  /**
   * Get the Spotify authorization URL
   */
  getSpotifyAuthUrl(): string {
    return spotifyService.getAuthUrl();
  }

  /**
   * Handle Spotify OAuth callback
   * - Exchange code for tokens
   * - Create / update user
   * - Fetch initial Spotify data
   * - Generate Music DNA & Aura
   * - Return JWT tokens
   */
  async handleSpotifyCallback(code: string) {
    // Exchange code for Spotify tokens
    const tokens = await spotifyService.exchangeCode(code);

    // Get Spotify user profile
    const spotifyUser = await spotifyService.getCurrentUser(tokens.access_token);

    // Encrypt tokens for storage
    const encryptedAccessToken = encrypt(tokens.access_token);
    const encryptedRefreshToken = encrypt(tokens.refresh_token);
    const tokenExpiry = new Date(Date.now() + tokens.expires_in * 1000);

    // Find or create user
    let user = await prisma.user.findUnique({
      where: { spotifyId: spotifyUser.id },
    });

    if (user) {
      // Update existing user
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          spotifyAccessToken: encryptedAccessToken,
          spotifyRefreshToken: encryptedRefreshToken,
          spotifyTokenExpiry: tokenExpiry,
          avatarUrl: spotifyUser.images?.[0]?.url || user.avatarUrl,
          lastActiveAt: new Date(),
        },
      });
    } else {
      // Create new user
      const username = generateUsername(spotifyUser.display_name || spotifyUser.id);
      user = await prisma.user.create({
        data: {
          spotifyId: spotifyUser.id,
          email: spotifyUser.email,
          username,
          displayName: spotifyUser.display_name || 'Music Lover',
          avatarUrl: spotifyUser.images?.[0]?.url,
          spotifyAccessToken: encryptedAccessToken,
          spotifyRefreshToken: encryptedRefreshToken,
          spotifyTokenExpiry: tokenExpiry,
        },
      });
    }

    // Fetch initial data and calculate DNA/Aura (fire and forget — don't block auth)
    this.initializeUserData(user.id, tokens.access_token).catch((err) =>
      logger.error('Failed to initialize user data:', err)
    );

    // Generate JWT tokens
    const jwtTokens = generateTokens(user.id, user.spotifyId);

    return {
      user: this.sanitizeUser(user),
      ...jwtTokens,
    };
  }

  /**
   * Refresh JWT token
   */
  async refreshToken(refreshToken: string) {
    try {
      const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as {
        userId: string;
        spotifyId: string;
      };

      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
      });

      if (!user) {
        throw new UnauthorizedError('User not found');
      }

      // Also refresh Spotify token if expired
      if (user.spotifyTokenExpiry && user.spotifyTokenExpiry < new Date()) {
        await this.refreshSpotifyToken(user.id);
      }

      const tokens = generateTokens(user.id, user.spotifyId);
      return {
        user: this.sanitizeUser(user),
        ...tokens,
      };
    } catch {
      throw new UnauthorizedError('Invalid refresh token');
    }
  }

  /**
   * Get the current authenticated user
   */
  async getCurrentUser(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        badges: { include: { badge: true } },
        _count: {
          select: {
            ratings: true,
            reviews: true,
            followers: true,
            following: true,
            lists: true,
          },
        },
      },
    });

    if (!user) throw new UnauthorizedError('User not found');
    return this.sanitizeUser(user);
  }

  /**
   * Refresh Spotify token for a user
   */
  async refreshSpotifyToken(userId: string): Promise<string> {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user?.spotifyRefreshToken) {
      throw new UnauthorizedError('No Spotify refresh token');
    }

    const decryptedRefreshToken = decrypt(user.spotifyRefreshToken);
    const tokens = await spotifyService.refreshToken(decryptedRefreshToken);

    const encryptedAccessToken = encrypt(tokens.access_token);
    const tokenExpiry = new Date(Date.now() + tokens.expires_in * 1000);

    await prisma.user.update({
      where: { id: userId },
      data: {
        spotifyAccessToken: encryptedAccessToken,
        spotifyTokenExpiry: tokenExpiry,
        ...(tokens.refresh_token && {
          spotifyRefreshToken: encrypt(tokens.refresh_token),
        }),
      },
    });

    return tokens.access_token;
  }

  /**
   * Get a valid Spotify access token for a user (refreshing if needed)
   */
  async getSpotifyToken(userId: string): Promise<string> {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user?.spotifyAccessToken) {
      throw new UnauthorizedError('No Spotify access token');
    }

    // Check if token is expired (with 5 min buffer)
    if (user.spotifyTokenExpiry && user.spotifyTokenExpiry < new Date(Date.now() + 5 * 60 * 1000)) {
      return this.refreshSpotifyToken(userId);
    }

    return decrypt(user.spotifyAccessToken);
  }

  /**
   * Initialize user data after first login
   */
  private async initializeUserData(userId: string, accessToken: string) {
    try {
      // Calculate Music DNA & Aura
      await musicDnaService.calculateDNA(userId, accessToken);
      await auraService.generateAura(userId);
    } catch (err) {
      logger.error(`Failed to initialize data for user ${userId}:`, err);
    }
  }

  /**
   * Strip sensitive fields from user
   */
  private sanitizeUser(user: any) {
    const { spotifyAccessToken, spotifyRefreshToken, spotifyTokenExpiry, ...safe } = user;
    return safe;
  }
}

export const authService = new AuthService();
