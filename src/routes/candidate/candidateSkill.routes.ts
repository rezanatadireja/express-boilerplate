import { Router } from "express";
import { CandidateSkillController } from "@/controllers/candidateSkill.controller";
import { CandidateSkillService } from "@/services/candidate/candidateSkill.service";
import upload from "@/middleware/upload";

const router = Router();

/* Initialize services and controller */
const candidateSkillService = new CandidateSkillService();
const candidateSkillController = new CandidateSkillController(candidateSkillService);

router.get("/", candidateSkillController.getAll);
router.get("/:id", candidateSkillController.getById);
router.post("/", upload.single('path'), candidateSkillController.create);
router.put("/:id", upload.single('path'), candidateSkillController.update);
router.delete("/:id", candidateSkillController.delete);
router.put("/:id/deactivate", candidateSkillController.deactivate);
router.put("/:id/activate", candidateSkillController.activate);

export default router;
