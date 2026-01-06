import { Router } from 'express';
import { PositionController } from '@/controllers/position.controller';
import { PositionService } from '@/services/data-master/position.service';
import { requireAuth } from '@/middleware/authMiddleware';

const router = Router();

/* Initialize services and controller */
const positionService = new PositionService();
const positionController = new PositionController(positionService);

router.get('/', positionController.getAll);
router.get('/:id', positionController.getById);
router.post('/', requireAuth, positionController.create);
router.put('/:id', requireAuth, positionController.update);
router.delete('/:id', positionController.delete);
router.put('/:id/deactivate', positionController.deactivate);
router.put('/:id/activate', positionController.activate);

export default router;
