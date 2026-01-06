import { Request, Response, NextFunction } from 'express';
import { StandardReferenceService } from '@/services/data-master/standardReference.service';
import { BaseController } from './base.controller';

export class StandardReferenceController extends BaseController {
    constructor(private standardReferenceService: StandardReferenceService) {
        super();
    }

    getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const page = req.query.page ? Number(req.query.page) : 1;
            const limit = req.query.limit ? Number(req.query.limit) : 10;
            const keyword = req.query.keyword ? String(req.query.keyword) : undefined;
            const withPagination = req.query.pagination ? req.query.pagination === 'true' : true;
            const status = req.query.status !== undefined ? Number(req.query.status) : undefined;
            const sortBy = req.query.sort_by === 'code' ? 'code' : 'name';
            const code = req.query.code ? String(req.query.code) : undefined;

            const result = await this.standardReferenceService.getAll(page, limit, keyword, withPagination, status, sortBy, code);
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
            return await this.standardReferenceService.getById(req.params.id);
        });
    };

    create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const userId = req.user.userId;
            return await this.standardReferenceService.create(req.body, userId);
        });
    };

    update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const userId = req.user.userId;
            return await this.standardReferenceService.update(req.params.id, req.body, userId);
        });
    };

    delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            await this.standardReferenceService.delete(req.params.id);
            return {
                data: {
                    message: "Data berhasil dihapus"
                }
            };
        });
    };

    deactivate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            await this.standardReferenceService.deactivate(req.params.id);
            return {
                data: {
                    message: "Data berhasil dinonaktifkan"
                }
            };
        });
    };

    activate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            await this.standardReferenceService.activate(req.params.id);
            return {
                data: {
                    message: "Data berhasil diaktifkan"
                }
            };
        });
    };
}
