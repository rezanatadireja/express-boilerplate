import { Router } from "express";
import { VillageController } from "@/controllers/village.controller";
import { VillageService } from "@/services/data-master/village.service";

const router = Router();

/* Initialize services and controller */
const villageService = new VillageService();
const villageController = new VillageController(villageService);

router.get("/", villageController.getAll);
router.get("/:id", villageController.getById);
router.post("/", villageController.create);
router.put("/:id", villageController.update);
router.delete("/:id", villageController.delete);
router.put("/:id/deactivate", villageController.deactivate);
router.put("/:id/activate", villageController.activate);

export default router;
