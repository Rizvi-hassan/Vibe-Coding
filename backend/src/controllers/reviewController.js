import Review from '../models/Review.js';
import Event from '../models/Event.js';

/**
 * @route   GET /api/events/:eventId/reviews
 * @desc    Get reviews for an event
 */
export const getEventReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ event: req.params.eventId })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 });

    const event = await Event.findById(req.params.eventId).select('_id');
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const avgRating =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : 0;

    res.json({
      success: true,
      reviews,
      averageRating: Math.round(avgRating * 10) / 10,
      total: reviews.length,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   POST /api/events/:eventId/reviews
 * @desc    Create or update review (authenticated user, after attending)
 */
export const createReview = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const { rating, comment, media } = req.body;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    let review = await Review.findOne({ event: eventId, user: req.user.id });

    if (review) {
      review.rating = rating ?? review.rating;
      review.comment = comment !== undefined ? comment : review.comment;
      if (Array.isArray(media)) review.media = media;
      await review.save();
    } else {
      review = await Review.create({
        event: eventId,
        user: req.user.id,
        rating,
        comment: comment || '',
        media: media || [],
      });
    }

    const populated = await Review.findById(review._id).populate('user', 'name avatar');

    res.json({ success: true, review: populated });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   DELETE /api/events/:eventId/reviews
 * @desc    Delete own review
 */
export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findOne({
      event: req.params.eventId,
      user: req.user.id,
    });

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    await review.deleteOne();
    res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    next(err);
  }
};
