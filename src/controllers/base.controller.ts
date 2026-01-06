import { Request, Response, NextFunction } from "express";
import { ApiResponse } from "@/utils/apiResponse";

export abstract class BaseController {
  protected async handleRequest(
    req: Request,
    res: Response,
    next: NextFunction,
    action: () => Promise<any>
  ): Promise<void> {
    try {
      const result = await action();
      if (result && result.meta) {  // Ubah dari result.pagination ke result.meta
        // Jika ada meta (pagination), gunakan response paginated
        ApiResponse.paginated(
            res, 
            result.data, 
            true,  // withPagination true karena ada meta
            result.meta
        );
    } else {
        // Jika tidak ada meta, gunakan response success biasa
        ApiResponse.success(res, result.data ?? result, result.message);
    }
    } catch (error) {
      next(error);
    }
  }
} 