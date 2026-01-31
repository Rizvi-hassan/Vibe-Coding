import Reminder from '../models/Reminder.js';
import Event from '../models/Event.js';
import User from '../models/User.js';

/**
 * @route   GET /api/reminders
 * @desc    Get user's reminders (protected)
 */
export const getReminders = async (req, res, next) => {
  try {
    const reminders = await Reminder.find({ user: req.user.id })
      .populate('event', 'title startDate venue poster')
      .sort({ remindAt: 1 });

    res.json({ success: true, reminders });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   POST /api/events/:eventId/reminders
 * @desc    Create reminder for event (protected)
 */
export const createReminder = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const { remindAt, channel } = req.body;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const user = await User.findById(req.user.id).select('reminderPreference');
    const remindChannel = channel || user.reminderPreference || 'in-app';

    let reminder = await Reminder.findOne({ user: req.user.id, event: eventId });

    if (reminder) {
      reminder.remindAt = remindAt ? new Date(remindAt) : event.startDate;
      reminder.channel = remindChannel;
      await reminder.save();
    } else {
      reminder = await Reminder.create({
        user: req.user.id,
        event: eventId,
        remindAt: remindAt ? new Date(remindAt) : new Date(event.startDate.getTime() - 24 * 60 * 60 * 1000), // 1 day before
        channel: remindChannel,
      });
      await Event.findByIdAndUpdate(eventId, { $inc: { reminderCount: 1 } });
    }

    const populated = await Reminder.findById(reminder._id).populate(
      'event',
      'title startDate venue poster'
    );

    res.json({ success: true, reminder: populated, message: 'Reminder set' });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   DELETE /api/events/:eventId/reminders
 * @desc    Remove reminder
 */
export const deleteReminder = async (req, res, next) => {
  try {
    const reminder = await Reminder.findOne({
      user: req.user.id,
      event: req.params.eventId,
    });

    if (!reminder) {
      return res.status(404).json({ success: false, message: 'Reminder not found' });
    }

    await Event.findByIdAndUpdate(reminder.event, { $inc: { reminderCount: -1 } });
    await reminder.deleteOne();

    res.json({ success: true, message: 'Reminder removed' });
  } catch (err) {
    next(err);
  }
};
