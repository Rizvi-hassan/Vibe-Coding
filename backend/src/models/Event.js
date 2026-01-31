import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
    },
    category: {
      type: String,
      required: true,
      enum: [
        'music',
        'tech',
        'sports',
        'art',
        'food',
        'business',
        'education',
        'wellness',
        'comedy',
        'other',
      ],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    venue: {
      name: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      state: String,
      zip: String,
      country: { type: String, default: 'USA' },
    },
    // GeoJSON for $near queries (required for location-based search)
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    poster: {
      type: String,
      default: null,
    },
    images: [{ type: String }],
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    maxAttendees: {
      type: Number,
      default: null, // null = unlimited
    },
    tags: [{ type: String }],
    // Analytics (denormalized for quick reads)
    viewCount: { type: Number, default: 0 },
    saveCount: { type: Number, default: 0 },
    reminderCount: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// GeoJSON index for $near / $geoWithin queries
eventSchema.index({ location: '2dsphere' });
eventSchema.index({ startDate: 1 });
eventSchema.index({ category: 1 });
eventSchema.index({ organizer: 1 });
eventSchema.index({ isFeatured: 1, isPublished: 1 });

eventSchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'event',
});

const Event = mongoose.model('Event', eventSchema);
export default Event;
