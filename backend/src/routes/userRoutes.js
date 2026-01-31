import express from 'express';
import {
  getProfile,
  updateProfile,
  saveEvent,
  unsaveEvent,
} from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All user routes require authentication
router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/saved-events/:eventId', saveEvent);
router.delete('/saved-events/:eventId', unsaveEvent);

export default router;
