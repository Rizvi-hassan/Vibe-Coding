import User from '../models/User.js';
import Event from '../models/Event.js';

/**
 * @route   GET /api/users/profile
 * @desc    Get current user profile (protected)
 */
export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('savedEvents', 'title startDate venue poster category location')
      .select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   PUT /api/users/profile
 * @desc    Update profile (interests, location, reminder preference)
 */
export const updateProfile = async (req, res, next) => {
  try {
    const allowed = ['name', 'interests', 'location', 'reminderPreference', 'avatar'];
    const updates = {};
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    });

    if (updates.location?.coordinates?.length === 2) {
      updates.location = {
        type: 'Point',
        coordinates: updates.location.coordinates,
        address: updates.location.address,
      };
    }

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true,
    })
      .select('-password')
      .populate('savedEvents', 'title startDate venue poster category');

    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   POST /api/users/saved-events/:eventId
 * @desc    Save event for user
 */
export const saveEvent = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const { eventId } = req.params;

    if (user.savedEvents.includes(eventId)) {
      return res.status(400).json({ success: false, message: 'Event already saved' });
    }

    user.savedEvents.push(eventId);
    await user.save();

    await Event.findByIdAndUpdate(eventId, { $inc: { saveCount: 1 } });

    const updatedUser = await User.findById(req.user.id)
      .populate('savedEvents', 'title startDate venue poster category')
      .select('-password');

    res.json({ success: true, user: updatedUser, message: 'Event saved' });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   DELETE /api/users/saved-events/:eventId
 * @desc    Unsave event
 */
export const unsaveEvent = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const { eventId } = req.params;

    user.savedEvents = user.savedEvents.filter(
      (id) => id.toString() !== eventId
    );
    await user.save();

    await Event.findByIdAndUpdate(eventId, { $inc: { saveCount: -1 } });

    const updatedUser = await User.findById(req.user.id)
      .populate('savedEvents', 'title startDate venue poster category')
      .select('-password');

    res.json({ success: true, user: updatedUser, message: 'Event removed from saved' });
  } catch (err) {
    next(err);
  }
};
