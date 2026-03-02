import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import prisma from '../config/database';
import { UnauthorizedError } from '../utils/errors';

export interface JwtPayload {
  userId: string;
  spotifyId: string;
  iat?: number;
  exp?: number;
}

/**
 * Require authentication — attaches user to req
 */
export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('No token provided');
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    req.user = user;
    req.userId = user.id;

    // Update last active
    prisma.user.update({
      where: { id: user.id },
      data: { lastActiveAt: new Date() },
    }).catch(() => {}); // Fire and forget

    next();
  } catch (error: any) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      next(new UnauthorizedError('Invalid or expired token'));
    } else {
      next(error);
    }
  }
}

/**
 * Optional authentication — attaches user if token present, doesn't fail otherwise
 */
export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    if (user) {
      req.user = user;
      req.userId = user.id;
    }

    next();
  } catch {
    // Silently continue without auth
    next();
  }
}

/**
 * Generate JWT tokens
 */
export function generateTokens(userId: string, spotifyId: string) {
  const accessToken = jwt.sign(
    { userId, spotifyId } as JwtPayload,
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRY as any }
  );

  const refreshToken = jwt.sign(
    { userId, spotifyId } as JwtPayload,
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRY as any }
  );

  return { accessToken, refreshToken };
}
