import { Router } from 'express';
import { StandardReferenceController } from '@/controllers/standardReference.controller';
import { StandardReferenceService } from '@/services/data-master/standardReference.service';

const router = Router();

// Initialize services and controller
const standardReferenceService = new StandardReferenceService();
const standardReferenceController = new StandardReferenceController(standardReferenceService);

router.get('/', standardReferenceController.getAll);
router.get('/:id', standardReferenceController.getById);
router.post('/', standardReferenceController.create);
router.put('/:id', standardReferenceController.update);
router.delete('/:id', standardReferenceController.delete);
router.put('/:id/deactivate', standardReferenceController.deactivate);
router.put('/:id/activate', standardReferenceController.activate);

export default router;
