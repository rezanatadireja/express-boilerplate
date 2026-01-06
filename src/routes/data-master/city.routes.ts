import { Router } from "express";
import { CityController } from "@/controllers/city.controller";
import { CityService } from "@/services/data-master/city.service";

const router = Router();

/* Initialize services and controller */
const cityService = new CityService();
const cityController = new CityController(cityService);

router.get("/", cityController.getAll);
router.get("/:id", cityController.getById);
router.post("/", cityController.create);
router.put("/:id", cityController.update);
router.delete("/:id", cityController.delete);
router.put("/:id/deactivate", cityController.deactivate);
router.put("/:id/activate", cityController.activate);

export default router;
