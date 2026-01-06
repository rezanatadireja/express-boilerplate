import { Router } from "express";
import { SectionContentController } from "@/controllers/sectionContent.controller";
import { SectionContentService } from "@/services/data-master/sectionContent.service";
import upload from "@/middleware/upload";

const router = Router();

/* Initialize services and controller */
const sectionContentService = new SectionContentService();
const sectionContentController = new SectionContentController(sectionContentService);

router.get("/", sectionContentController.getAll);
router.get("/:id", sectionContentController.getById);
router.post("/", upload.single("path"), sectionContentController.create);
router.put("/:id", upload.single("path"), sectionContentController.update);
router.delete("/:id", sectionContentController.delete);
router.put("/:id/deactivate", sectionContentController.deactivate);
router.put("/:id/activate", sectionContentController.activate);

export default router;
