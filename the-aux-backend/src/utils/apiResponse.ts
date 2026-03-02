import { Response } from 'express';
import { PaginationMeta } from '../types/api.types';

export class ApiResponse {
  static success<T>(res: Response, data: T, message?: string, statusCode = 200, meta?: PaginationMeta) {
    return res.status(statusCode).json({
      success: true,
      data,
      message,
      ...(meta && { meta }),
    });
  }

  static created<T>(res: Response, data: T, message = 'Created successfully') {
    return ApiResponse.success(res, data, message, 201);
  }

  static noContent(res: Response) {
    return res.status(204).send();
  }

  static error(res: Response, message: string, statusCode = 500, error?: any) {
    return res.status(statusCode).json({
      success: false,
      error: message,
      ...(process.env.NODE_ENV === 'development' && error && { details: error }),
    });
  }

  static badRequest(res: Response, message = 'Bad request') {
    return ApiResponse.error(res, message, 400);
  }

  static unauthorized(res: Response, message = 'Unauthorized') {
    return ApiResponse.error(res, message, 401);
  }

  static forbidden(res: Response, message = 'Forbidden') {
    return ApiResponse.error(res, message, 403);
  }

  static notFound(res: Response, message = 'Not found') {
    return ApiResponse.error(res, message, 404);
  }

  static conflict(res: Response, message = 'Conflict') {
    return ApiResponse.error(res, message, 409);
  }

  static tooMany(res: Response, message = 'Too many requests') {
    return ApiResponse.error(res, message, 429);
  }

  static paginated<T>(res: Response, data: T[], meta: PaginationMeta) {
    return res.status(200).json({
      success: true,
      data,
      meta,
    });
  }
}
