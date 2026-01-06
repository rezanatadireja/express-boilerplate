import { Request, Response, NextFunction } from 'express';
import { LogService } from '@/services/log.service';
import { BaseController } from './base.controller';

export class LogController extends BaseController {
  constructor(private logService: LogService) {
    super();
  }

  // Create log entry
  createLog = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      const { type, ...logData } = req.body;
      
      switch (type) {
        case 'create':
          await LogService.created_log(logData);
          break;
        case 'update':
          await LogService.updated_log(logData);
          break;
        case 'delete':
          await LogService.deleted_log(logData);
          break;
        case 'login':
          await LogService.login_log(logData);
          break;
        case 'error':
          await LogService.error_log(logData);
          break;
        default:
          throw new Error('Invalid log type');
      }
      
      return { message: 'Log created successfully' };
    });
  };

  // Helper methods for specific log types
  createActivityLog = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      await LogService.created_log({
        userId: req.user?.userId,
        url: req.originalUrl,
        ...req.body
      });
      return { message: 'Activity log created successfully' };
    });
  };

  updateActivityLog = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      await LogService.updated_log({
        userId: req.user?.userId,
        url: req.originalUrl,
        ...req.body
      });
      return { message: 'Update log created successfully' };
    });
  };

  deleteActivityLog = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      await LogService.deleted_log({
        userId: req.user?.userId,
        url: req.originalUrl,
        ...req.body
      });
      return { message: 'Delete log created successfully' };
    });
  };

  loginLog = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      await LogService.login_log({
        userId: req.user?.userId,
        url: req.originalUrl,
        visitor: req.ip
      });
      return { message: 'Login log created successfully' };
    });
  };

  errorLog = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      await LogService.error_log({
        userId: req.user?.userId,
        url: req.originalUrl,
        ...req.body
      });
      return { message: 'Error log created successfully' };
    });
  };
}