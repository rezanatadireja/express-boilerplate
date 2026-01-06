import { Router } from "express";
import { FaqController } from "@/controllers/faq.controller";
import { FaqService } from "@/services/data-master/faq.service";

const router = Router();

/* Initialize services and controller */
const faqService = new FaqService();
const faqController = new FaqController(faqService);

router.get("/", faqController.getAll);
router.get("/:id", faqController.getById);
router.post("/", faqController.create);
router.put("/:id", faqController.update);
router.delete("/:id", faqController.delete);
router.put("/:id/deactivate", faqController.deactivate);
router.put("/:id/activate", faqController.activate);

export default router;
