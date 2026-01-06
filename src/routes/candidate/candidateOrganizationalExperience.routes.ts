import { Router } from "express";
import { CandidateOrganizationalExperienceController } from "@/controllers/candidateOrganizationalExperience.controller";
import { CandidateOrganizationalExperienceService } from "@/services/candidate/candidateOrganizationalExperience.service";

const router = Router();

/* Initialize services and controller */
const candidateOrganizationalExperienceService = new CandidateOrganizationalExperienceService();
const candidateOrganizationalExperienceController = new CandidateOrganizationalExperienceController(candidateOrganizationalExperienceService);

router.get("/", candidateOrganizationalExperienceController.getAll);
router.get("/:id", candidateOrganizationalExperienceController.getById);
router.post("/", candidateOrganizationalExperienceController.create);
router.put("/:id", candidateOrganizationalExperienceController.update);
router.delete("/:id", candidateOrganizationalExperienceController.delete);
router.put("/:id/deactivate", candidateOrganizationalExperienceController.deactivate);
router.put("/:id/activate", candidateOrganizationalExperienceController.activate);

export default router;
