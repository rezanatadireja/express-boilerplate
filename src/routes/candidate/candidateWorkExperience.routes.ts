import { Router } from "express";
import { CandidateWorkExperienceController } from "@/controllers/candidateWorkExperience.controller";
import { CandidateWorkExperienceService } from "@/services/candidate/candidateWorkExperience.service";

const router = Router();

/* Initialize services and controller */
const candidateWorkExperienceService = new CandidateWorkExperienceService();
const candidateWorkExperienceController = new CandidateWorkExperienceController(candidateWorkExperienceService);

router.get("/", candidateWorkExperienceController.getAll);
router.get("/:id", candidateWorkExperienceController.getById);
router.post("/", candidateWorkExperienceController.create);
router.put("/:id", candidateWorkExperienceController.update);
router.delete("/:id", candidateWorkExperienceController.delete);
router.put("/:id/deactivate", candidateWorkExperienceController.deactivate);
router.put("/:id/activate", candidateWorkExperienceController.activate);

export default router;
