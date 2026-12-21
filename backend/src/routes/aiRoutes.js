import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import * as aiController from '../controllers/aiController.js';

const router = Router();
router.use(authMiddleware);

router.post('/generate-plan', aiController.generatePlan);

export default router;