import { Router } from "express";
import { CandidateEducationalBackgroundController } from "@/controllers/candidateEducationalBackground.controller";
import { CandidateEducationalBackgroundService } from "@/services/candidate/candidateEducationalBackground.service";

const router = Router();

/* Initialize services and controller */
const candidateEducationalBackgroundService = new CandidateEducationalBackgroundService();
const candidateEducationalBackgroundController = new CandidateEducationalBackgroundController(candidateEducationalBackgroundService);

router.get("/", candidateEducationalBackgroundController.getAll);
router.get("/:id", candidateEducationalBackgroundController.getById);
router.post("/", candidateEducationalBackgroundController.create);
router.put("/:id", candidateEducationalBackgroundController.update);
router.delete("/:id", candidateEducationalBackgroundController.delete);
router.put("/:id/deactivate", candidateEducationalBackgroundController.deactivate);
router.put("/:id/activate", candidateEducationalBackgroundController.activate);

export default router;
