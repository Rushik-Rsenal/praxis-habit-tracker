import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import * as habitController from '../controllers/habitController.js';

const router = Router();
router.use(authMiddleware);

router.get('/', habitController.getHabits);
router.post('/', habitController.createHabit);
router.patch('/:id', habitController.updateHabit);
router.post('/:id/toggle', habitController.toggleHabit);
router.delete('/:id', habitController.deleteHabit);

export default router;