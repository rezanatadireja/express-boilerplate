import { Router } from "express";
import { TerritoryController } from "@/controllers/territory.controller";
import { TerritoryService } from "@/services/data-master/territory.service";

const router = Router();

/* Initialize services and controller */
const territoryService = new TerritoryService();
const territoryController = new TerritoryController(territoryService);

router.get("/", territoryController.getAll);
router.get("/:id", territoryController.getById);
router.post("/", territoryController.create);
router.put("/:id", territoryController.update);
router.delete("/:id", territoryController.delete);
router.put("/:id/deactivate", territoryController.deactivate);
router.put("/:id/activate", territoryController.activate);

export default router;
