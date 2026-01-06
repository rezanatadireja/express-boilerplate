import { Router } from 'express'
import { CandidateController } from '@/controllers/candidate.controller'
import { CandidateService } from '@/services/candidate/candidate.service'
import upload from '@/middleware/upload'

const router = Router()

/* Initialize services and controller */
const candidateService = new CandidateService()
const candidateController = new CandidateController(candidateService)

router.get('/', candidateController.getAll)
router.get('/:id', candidateController.getById)
router.post('/', upload.single('path_image'), candidateController.create)
router.put('/:id', upload.single('path_image'), candidateController.update)
router.delete('/:id', candidateController.delete)
router.put('/:id/deactivate', candidateController.deactivate)
router.put('/:id/activate', candidateController.activate)

export default router
