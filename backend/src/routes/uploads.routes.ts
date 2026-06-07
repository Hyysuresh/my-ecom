import { Router } from 'express';
import { uploadProductImage } from '../controllers/uploads.controller';

const router = Router();

router.post('/product-image', uploadProductImage);

export default router;
