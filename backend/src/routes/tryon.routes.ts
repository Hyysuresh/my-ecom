import { Router } from 'express';
import { tryOnProduct } from '../controllers/tryon.controller';

const router = Router();
router.post('/', tryOnProduct);

export default router;