import { Router } from "express";
import { SectionContentItemController } from "@/controllers/sectionContentItem.controller";
import { SectionContentItemService } from "@/services/data-master/sectionContentItem.service";
import upload from "@/middleware/upload";

const router = Router();

/* Initialize services and controller */
const sectionContentItemService = new SectionContentItemService();
const sectionContentItemController = new SectionContentItemController(sectionContentItemService);

router.get("/", sectionContentItemController.getAll);
router.get("/:id", sectionContentItemController.getById);
router.post("/", upload.single("path"), sectionContentItemController.create);
router.put("/:id", upload.single("path"), sectionContentItemController.update);
router.delete("/:id", sectionContentItemController.delete);
router.put("/:id/deactivate", sectionContentItemController.deactivate);
router.put("/:id/activate", sectionContentItemController.activate);

export default router;
