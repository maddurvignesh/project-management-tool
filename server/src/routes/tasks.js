import { Router } from 'express';
import {
  createTask, getTasks, getTask, updateTask, deleteTask, moveTask,
} from '../controllers/taskController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.post('/project/:projectId', createTask);
router.get('/project/:projectId', getTasks);
router.route('/:id').get(getTask).put(updateTask).delete(deleteTask);
router.patch('/:id/move', moveTask);

export default router;
