import { Request, Response, NextFunction } from 'express';
import { partyService } from '../services/party.service';
import { ApiResponse } from '../utils/apiResponse';

export class PartyController {
  /**
   * POST /api/party
   */
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const party = await partyService.createParty(req.userId!, req.body);
      ApiResponse.created(res, party);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/party
   */
  static async browse(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await partyService.browseParties(req.query);
      ApiResponse.success(res, result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/party/:id
   */
  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const party = await partyService.getById(req.params.id);
      ApiResponse.success(res, party);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/party/:id/join
   */
  static async join(req: Request, res: Response, next: NextFunction) {
    try {
      await partyService.joinParty(req.params.id, req.userId!);
      ApiResponse.success(res, null, 'Joined party');
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/party/:id/start
   */
  static async start(req: Request, res: Response, next: NextFunction) {
    try {
      const party = await partyService.startParty(req.params.id, req.userId!);
      ApiResponse.success(res, party, 'Party started');
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/party/:id/message
   */
  static async sendMessage(req: Request, res: Response, next: NextFunction) {
    try {
      const message = await partyService.sendMessage(req.params.id, req.userId!, req.body.content);
      ApiResponse.created(res, message);
    } catch (error) {
      next(error);
    }
  }
}
