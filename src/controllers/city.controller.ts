import { Request, Response, NextFunction } from "express";
import { CityService } from "@/services/data-master/city.service";
import { BaseController } from "./base.controller";

export class CityController extends BaseController {
  constructor(private cityService: CityService) {
    super();
  }

  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      const page = req.query.page ? Number(req.query.page) : 1;
      const limit = req.query.limit ? Number(req.query.limit) : 10;
      const keyword = req.query.keyword ? String(req.query.keyword) : undefined;
      const withPagination = req.query.pagination ? req.query.pagination === 'true' : true;
      const status = req.query.status !== undefined ? Number(req.query.status) : undefined;

      const result = await this.cityService.getAll(page, limit, keyword, withPagination, status);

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
      return await this.cityService.getById(req.params.id);
    });
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      const userId = req.user.userId;
      return await this.cityService.create(req.body, userId);
    });
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      const userId = req.user.userId;
      return await this.cityService.update(req.params.id, req.body, userId);
    });
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      await this.cityService.delete(req.params.id);
      return {
        data: {
          message: "Data berhasil dihapus"
        }
      };
    });
  };

  deactivate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
        return await this.cityService.deactivate(req.params.id);
    });
  };

  activate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      await this.handleRequest(req, res, next, async () => {
          return await this.cityService.activate(req.params.id);
      });
  };
}
