import { Router } from 'express';
import { createComment, getComments, deleteComment } from '../controllers/commentController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.post('/task/:taskId', createComment);
router.get('/task/:taskId', getComments);
router.delete('/:id', deleteComment);

export default router;
