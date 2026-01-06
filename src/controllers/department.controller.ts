import { Request, Response, NextFunction } from "express";
import { DepartmentService } from "@/services/data-master/department.service";
import { BaseController } from "./base.controller";

export class DepartmentController extends BaseController {
  constructor(private departmentService: DepartmentService) {
    super();
  }

  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      const page = req.query.page ? Number(req.query.page) : 1;
      const limit = req.query.limit ? Number(req.query.limit) : 10;
      const keyword = req.query.keyword ? String(req.query.keyword) : undefined;
      const withPagination = req.query.pagination ? req.query.pagination === 'true' : true;

      const result = await this.departmentService.getAll(page, limit, keyword, withPagination);

      if (!result.data || result.data.length === 0) {
        return {
            data: [],
            message: "Data not found",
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
      return await this.departmentService.getById(req.params.id);
    });
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      const userId = req.user.userId;
      return await this.departmentService.create(req.body, userId);
    });
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      const userId = req.user.userId;
      return await this.departmentService.update(req.params.id, req.body, userId);
    });
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      return await this.departmentService.delete(req.params.id);
    });
  };

  deactivate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
        return await this.departmentService.deactivate(req.params.id);
    });
  };

  activate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      await this.handleRequest(req, res, next, async () => {
          return await this.departmentService.activate(req.params.id);
      });
  };
}
