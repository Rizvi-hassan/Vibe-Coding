import Event from '../models/Event.js';
import mongoose from 'mongoose';

/**
 * @route   GET /api/events
 * @desc    List events with optional filters: location ($near), category, featured, search
 */
export const getEvents = async (req, res, next) => {
  try {
    const {
      lng,
      lat,
      maxDistance = 50000,
      category,
      featured,
      search,
      startDate,
      endDate,
      page = 1,
      limit = 12,
    } = req.query;

    const query = { isPublished: true };

    if (category) query.category = category;
    if (featured === 'true') query.isFeatured = true;
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { 'venue.name': new RegExp(search, 'i') },
      ];
    }
    if (startDate) query.startDate = { $gte: new Date(startDate) };
    if (endDate) query.endDate = { $lte: new Date(endDate) };

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;
    const sort = { startDate: 1 };

    // GeoJSON $near: find events near [lng, lat] within maxDistance (meters)
    if (lng != null && lat != null && !isNaN(parseFloat(lng)) && !isNaN(parseFloat(lat))) {
      query.location = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: parseInt(maxDistance, 10) || 50000,
        },
      };
    }

    const [events, total] = await Promise.all([
      Event.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .populate('organizer', 'name avatar')
        .lean(),
      Event.countDocuments(query),
    ]);

    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      events,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: totalPages,
        hasNext: pageNum < totalPages,
        hasPrev: pageNum > 1,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   GET /api/events/featured
 * @desc    Get featured events (for landing)
 */
export const getFeaturedEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ isPublished: true, isFeatured: true })
      .sort({ startDate: 1 })
      .limit(8)
      .populate('organizer', 'name avatar');

    res.json({ success: true, events });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   GET /api/events/popular
 * @desc    Get popular events by viewCount (for landing)
 */
export const getPopularEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ isPublished: true })
      .sort({ viewCount: -1, startDate: 1 })
      .limit(8)
      .populate('organizer', 'name avatar');

    res.json({ success: true, events });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   GET /api/events/:id
 * @desc    Get single event by ID (increment viewCount for non-owners)
 */
export const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).populate(
      'organizer',
      'name email avatar'
    );

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const isOwner = req.user && event.organizer && event.organizer._id?.toString() === req.user.id;
    if (!event.isPublished && !isOwner) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    // Increment view count only for non-owners
    if (!isOwner) {
      await Event.findByIdAndUpdate(req.params.id, { $inc: { viewCount: 1 } });
    }

    res.json({ success: true, event });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   POST /api/events
 * @desc    Create event (organizer only)
 */
export const createEvent = async (req, res, next) => {
  try {
    req.body.organizer = req.user.id;

    if (!req.body.location?.coordinates?.length) {
      return res.status(400).json({ success: false, message: 'Location coordinates required' });
    }
    req.body.location = {
      type: 'Point',
      coordinates: req.body.location.coordinates,
    };

    const event = await Event.create(req.body);
    const populated = await Event.findById(event._id).populate('organizer', 'name avatar');

    res.status(201).json({ success: true, event: populated });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   PUT /api/events/:id
 * @desc    Update event (organizer owner only)
 */
export const updateEvent = async (req, res, next) => {
  try {
    let event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    if (event.organizer.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this event' });
    }

    if (req.body.location?.coordinates?.length === 2) {
      req.body.location = {
        type: 'Point',
        coordinates: req.body.location.coordinates,
      };
    }

    event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('organizer', 'name avatar');

    res.json({ success: true, event });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   DELETE /api/events/:id
 * @desc    Delete event (organizer owner only)
 */
export const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    if (event.organizer.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this event' });
    }

    await event.deleteOne();
    res.json({ success: true, message: 'Event deleted' });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   GET /api/events/organizer/my-events
 * @desc    Get events created by current organizer
 */
export const getMyEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ organizer: req.user.id })
      .sort({ startDate: -1 })
      .populate('organizer', 'name avatar');

    res.json({ success: true, events });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   GET /api/events/organizer/analytics/:eventId
 * @desc    Get analytics for single event (organizer only)
 */
export const getEventAnalytics = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    if (event.organizer.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const Review = (await import('../models/Review.js')).default;
    const reviews = await Review.find({ event: event._id })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 });

    const avgRating =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : 0;

    res.json({
      success: true,
      analytics: {
        viewCount: event.viewCount,
        saveCount: event.saveCount,
        reminderCount: event.reminderCount,
        reviewCount: reviews.length,
        averageRating: Math.round(avgRating * 10) / 10,
        reviews,
      },
    });
  } catch (err) {
    next(err);
  }
};
