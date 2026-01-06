import { Router } from "express";
import { MenuController } from "@/controllers/menu.controller";
import { MenuService } from "@/services/data-master/menu.service";
import { requireAuth } from "@/middleware/authMiddleware";

const router = Router();

/* Initialize services and controller */
const menuService = new MenuService();
const menuController = new MenuController(menuService);

router.get("/", menuController.getAll);
router.get("/:id", menuController.getById);
router.post("/", requireAuth, menuController.create);
router.put("/:id", requireAuth, menuController.update);
router.delete("/:id", menuController.delete);
router.post("/build-menu", menuController.getTree);
router.put("/:id/deactivate", menuController.deactivate);
router.put("/:id/activate", menuController.activate);

export default router;
