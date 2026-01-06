import { Router } from "express";
import { DocumentTypeController } from "@/controllers/documentType.controller";
import { DocumentTypeService } from "@/services/data-master/documentType.service";
import { requireAuth } from "@/middleware/authMiddleware";

const router = Router();

/* Initialize services and controller */
const documentTypeService = new DocumentTypeService();
const documentTypeController = new DocumentTypeController(documentTypeService);

router.get("/", documentTypeController.getAll);
router.get("/:id", documentTypeController.getById);
router.post("/", requireAuth, documentTypeController.create);
router.put("/:id", requireAuth, documentTypeController.update);
router.delete("/:id", documentTypeController.delete);
router.put("/:id/deactivate", documentTypeController.deactivate);
router.put("/:id/activate", documentTypeController.activate);

export default router;
