import { Router } from "express";
import { ProvinceController } from "@/controllers/province.controller";
import { ProvinceService } from "@/services/data-master/province.service";

const router = Router();

/* Initialize services and controller */
const provinceService = new ProvinceService();
const provinceController = new ProvinceController(provinceService);

router.get("/", provinceController.getAll);
router.get("/:id", provinceController.getById);
router.post("/", provinceController.create);
router.put("/:id", provinceController.update);
router.delete("/:id", provinceController.delete);
router.put("/:id/deactivate", provinceController.deactivate);
router.put("/:id/activate", provinceController.activate);

export default router;
