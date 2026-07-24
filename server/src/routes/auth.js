import { Router } from 'express';
import { register, login, getMe, searchUsers } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.post('/register', validate({
  username: ['required'],
  email: ['required', 'email'],
  password: ['required', 'minlength:6'],
}), register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.get('/search', protect, searchUsers);

export default router;
