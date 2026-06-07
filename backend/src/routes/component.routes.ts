import { Router } from 'express';
import { ComponentController } from '../controllers/component.controller';

const router = Router();

router.post('/generate', ComponentController.generate);
router.get('/components', ComponentController.getAll);
router.get('/components/:id', ComponentController.getById);
router.post('/components', ComponentController.create);
router.delete('/components/:id', ComponentController.delete);

export default router;
