import express from 'express';
import { getReminders } from '../controllers/reminderController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.get('/', getReminders);

export default router;
