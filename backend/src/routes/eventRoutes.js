import express from 'express';
import {
  getEvents,
  getFeaturedEvents,
  getPopularEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getMyEvents,
  getEventAnalytics,
} from '../controllers/eventController.js';
import { protect, authorize } from '../middleware/auth.js';
import {
  getEventReviews,
  createReview,
  deleteReview,
} from '../controllers/reviewController.js';
import {
  createReminder,
  deleteReminder,
} from '../controllers/reminderController.js';

const router = express.Router();

// Public routes (no auth required)
router.get('/', getEvents);
router.get('/featured', getFeaturedEvents);
router.get('/popular', getPopularEvents);
router.get('/:id', getEventById);

// Event reviews (get public; create/delete protected)
router.get('/:eventId/reviews', getEventReviews);
router.post('/:eventId/reviews', protect, createReview);
router.delete('/:eventId/reviews', protect, deleteReview);

// Reminders (protected)
router.post('/:eventId/reminders', protect, createReminder);
router.delete('/:eventId/reminders', protect, deleteReminder);

// Organizer-only routes
router.post('/', protect, authorize('organizer'), createEvent);
router.put('/:id', protect, authorize('organizer'), updateEvent);
router.delete('/:id', protect, authorize('organizer'), deleteEvent);
router.get('/organizer/my-events', protect, authorize('organizer'), getMyEvents);
router.get('/organizer/analytics/:eventId', protect, authorize('organizer'), getEventAnalytics);

export default router;
