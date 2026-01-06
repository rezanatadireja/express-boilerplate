import { Request, Response, NextFunction } from 'express';
import { StandardReferenceDetailService } from '@/services/data-master/standardReferenceDetail.service';
import { BaseController } from './base.controller';

export class StandardReferenceDetailController extends BaseController {
    constructor(private standardReferenceDetailService: StandardReferenceDetailService) {
        super();
    }

    getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const page = req.query.page ? Number(req.query.page) : 1;
            const limit = req.query.limit ? Number(req.query.limit) : 10;
            const keyword = req.query.keyword ? String(req.query.keyword) : undefined;
            const withPagination = req.query.pagination ? req.query.pagination === 'true' : true;
            const status = req.query.status !== undefined ? Number(req.query.status) : undefined;
            const sortBy = req.query.sort_by === 'code' ? 'code' : 'code';

            const result = await this.standardReferenceDetailService.getAll(page, limit, keyword, withPagination, status, sortBy);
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
            return await this.standardReferenceDetailService.getById(req.params.id);
        });
    };

    create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const userId = req.user.userId;
            return await this.standardReferenceDetailService.create(req.body, userId);
        });
    };

    update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const userId = req.user.userId;
            return await this.standardReferenceDetailService.update(req.params.id, req.body, userId);
        });
    };

    delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            await this.standardReferenceDetailService.delete(req.params.id);
            return {
                data: {
                    message: "Data berhasil dihapus"
                }
            };
        });
    };

    deactivate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            await this.standardReferenceDetailService.deactivate(req.params.id);
            return {
                data: {
                    message: "Data berhasil dinonaktifkan"
                }
            };
        });
    };

    activate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            await this.standardReferenceDetailService.activate(req.params.id);
            return {
                data: {
                    message: "Data berhasil diaktifkan"
                }
            };
        });
    };
}
