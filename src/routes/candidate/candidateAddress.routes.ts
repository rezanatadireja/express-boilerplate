import { Router } from "express";
import { CandidateAddressController } from "@/controllers/candidateAddress.controller";
import { CandidateAddressService } from "@/services/candidate/candidateAddress.service";

const router = Router();

/* Initialize services and controller */
const candidateAddressService = new CandidateAddressService();
const candidateAddressController = new CandidateAddressController(candidateAddressService);

router.get("/", candidateAddressController.getAll);
router.get("/:id", candidateAddressController.getById);
router.post("/", candidateAddressController.create);
router.put("/:id", candidateAddressController.update);
router.delete("/:id", candidateAddressController.delete);
router.put("/:id/deactivate", candidateAddressController.deactivate);
router.put("/:id/activate", candidateAddressController.activate);

export default router;
