import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import * as categoryController from '../controllers/categoryController.js';

// maps the URLs/ HTTP methods to controllers

const router = Router();
router.use(authMiddleware);
router.post('/', categoryController.create);
router.get('/', categoryController.getAll);
router.get('/:id', categoryController.getOne);
router.patch('/:id', categoryController.update);
router.delete('/:id', categoryController.remove);


export default router;