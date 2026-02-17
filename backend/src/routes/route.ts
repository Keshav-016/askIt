import { Router } from 'express';
import Controller from '../controllers/controller';
import { upload } from '../middleware/upload';

const router = Router();

router.post('/getResponse', Controller.GetResponse);
router.post('/upload', upload.array('documents', 10), Controller.uploadDocuments);

export default router;
