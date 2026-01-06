import { Request, Response, NextFunction } from "express";
import { DocumentTypeService } from "@/services/data-master/documentType.service";
import { BaseController } from "./base.controller";

export class DocumentTypeController extends BaseController {
  constructor(private documentTypeService: DocumentTypeService) {
    super();
  }

  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      const page = req.query.page ? Number(req.query.page) : 1;
      const limit = req.query.limit ? Number(req.query.limit) : 10;
      const keyword = req.query.keyword ? String(req.query.keyword) : undefined;
      const withPagination = req.query.pagination ? req.query.pagination === 'true' : true;

      const result = await this.documentTypeService.getAll(page, limit, keyword, withPagination);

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
      return await this.documentTypeService.getById(req.params.id);
    });
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      const userId = req.user.userId;
      return await this.documentTypeService.create(req.body, userId);
    });
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      const userId = req.user.userId;
      return await this.documentTypeService.update(req.params.id, req.body, userId);
    });
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      await this.documentTypeService.delete(req.params.id);
      return null;
    });
  };

  deactivate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
        return await this.documentTypeService.deactivate(req.params.id);
    });
  };

  activate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      await this.handleRequest(req, res, next, async () => {
          return await this.documentTypeService.activate(req.params.id);
      });
  };
}
