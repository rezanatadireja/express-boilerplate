import { Router } from "express";
import { DepartmentController } from "@/controllers/department.controller";
import { DepartmentService } from "@/services/data-master/department.service";

const router = Router();

/* Initialize services and controller */
const departmentService = new DepartmentService();
const departmentController = new DepartmentController(departmentService);

router.get("/", departmentController.getAll);
router.get("/:id", departmentController.getById);
router.post("/", departmentController.create);
router.put("/:id", departmentController.update);
router.delete("/:id", departmentController.delete);
router.put("/:id/deactivate", departmentController.deactivate);
router.put("/:id/activate", departmentController.activate);

export default router;
