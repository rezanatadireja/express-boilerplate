import { Request, Response, NextFunction } from "express";
import { MenuService } from "@/services/data-master/menu.service";
import { BaseController } from "./base.controller";

export class MenuController extends BaseController {
  constructor(private menuService: MenuService) {
    super();
  }

  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      const page = req.query.page ? Number(req.query.page) : 1;
      const limit = req.query.limit ? Number(req.query.limit) : 10;
      const keyword = req.query.keyword ? String(req.query.keyword) : undefined;

      const result = await this.menuService.getAll(page, limit, keyword);

      if (!result.data || result.data.length === 0) {
        return {
          data: [],
          message: "Data not found"
        };
      }

      return {
        data: result.data,
        pagination: result.meta?.pagination || {
          total: 0,
          page,
          limit,
          total_pages: 0
        }
      };
    });
  };

  getTree = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      return await this.menuService.tree();
    });
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      return await this.menuService.getById(req.params.id);
    });
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      const userId = req.user.userId;
      return await this.menuService.create(req.body, userId);
    });
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      const userId = req.user.userId;
      return await this.menuService.update(req.params.id, req.body, userId);
    });
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
      await this.menuService.delete(req.params.id);
      return null;
    });
  };

  deactivate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await this.handleRequest(req, res, next, async () => {
        return await this.menuService.deactivate(req.params.id);
    });
  };

  activate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      await this.handleRequest(req, res, next, async () => {
          return await this.menuService.activate(req.params.id);
      });
  };
}
