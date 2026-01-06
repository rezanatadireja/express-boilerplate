import { Router } from "express";
import { DistrictController } from "@/controllers/district.controller";
import { DistrictService } from "@/services/data-master/district.service";

const router = Router();

/* Initialize services and controller */
const districtService = new DistrictService();
const districtController = new DistrictController(districtService);

router.get("/", districtController.getAll);
router.get("/:id", districtController.getById);
router.post("/", districtController.create);
router.put("/:id", districtController.update);
router.delete("/:id", districtController.delete);
router.put("/:id/deactivate", districtController.deactivate);
router.put("/:id/activate", districtController.activate);

export default router;
