import { Router } from 'express';
import { StandardReferenceDetailController } from '@/controllers/standardReferenceDetail.controller';
import { StandardReferenceDetailService } from '@/services/data-master/standardReferenceDetail.service';
import { requireAuth } from '@/middleware/authMiddleware';

const router = Router();

/* Initialize services and controller */
const standardReferenceDetailService = new StandardReferenceDetailService();
const standardReferenceDetailController = new StandardReferenceDetailController(standardReferenceDetailService);

router.get('/', standardReferenceDetailController.getAll);
router.get('/:id', standardReferenceDetailController.getById);
router.post('/', requireAuth, standardReferenceDetailController.create);
router.put('/:id', requireAuth, standardReferenceDetailController.update);
router.delete('/:id', standardReferenceDetailController.delete);
router.put('/:id/deactivate', standardReferenceDetailController.deactivate);
router.put('/:id/activate', standardReferenceDetailController.activate);

export default router;
