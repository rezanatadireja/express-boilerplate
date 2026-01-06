import { Request, Response, NextFunction } from "express";
import { CandidateService } from "@/services/candidate/candidate.service";
import { BaseController } from "./base.controller";

export class CandidateController extends BaseController {
  constructor(private candidateService: CandidateService) {
    super();
  }

  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      const page = req.query.page ? Number(req.query.page) : 1;
      const limit = req.query.limit ? Number(req.query.limit) : 10;
      const keyword = req.query.keyword ? String(req.query.keyword) : undefined;
      const withPagination = req.query.pagination ? req.query.pagination === 'true' : true;
      const status = req.query.status !== undefined ? Number(req.query.status) : undefined;
      const orderByField = req.query.orderByField ? String(req.query.orderByField) : 'registered_number';
      const orderByDirection = req.query.orderByDirection === 'desc' ? 'desc' : 'asc';

      const result = await this.candidateService.getAll(page, limit, keyword, withPagination, status, orderByField, orderByDirection);

      if (!result.data || result.data.length === 0) {
        if (keyword) {
          return {
            data: [],
            message: "Data tidak ditemukan"
          };
        }
        return {
          data: [],
          message: "Data tidak ditemukan",
          ...(withPagination && { meta: result.meta })
        };
      }

      return {
        data: result.data,
        ...(withPagination && { meta: result.meta })
      };
    });
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      return await this.candidateService.getById(req.params.id);
    });
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      const userId = req.user.userId;
      return await this.candidateService.create(req.body, userId, req.file);
    });
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      const userId = req.user.userId;
      return await this.candidateService.update(req.params.id, req.body, userId, req.file);
    });
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      await this.candidateService.delete(req.params.id);
      return {
        data: {
          message: "Data berhasil dihapus"
        }
      };
    });
  };

  deactivate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
        await this.candidateService.deactivate(req.params.id);
        return {
            data: {
                message: "Data berhasil dinonaktifkan"
            }
        };
    });
  };

  activate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      await this.handleRequest(req, res, next, async () => {
          await this.candidateService.activate(req.params.id);
          return {
              data: {
                  message: "Data berhasil diaktifkan"
              }
          };
      });
  };
}
