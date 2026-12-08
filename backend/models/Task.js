import { Schema, model } from 'mongoose';

// notes live inside the task, timestamps gives each note createdAt and updatedAt
const noteSchema = new Schema({
  text: {
    type: String,
    required: true,
    trim: true,
  },
}, { timestamps: true });

const taskSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  // where the restaurant came from: typed in by hand or saved from search
  source: {
    type: String,
    enum: ['manual', 'geoapify'],
    default: 'manual',
  },
  // these come from the Geoapify search result
  placeId: {
    type: String,
  },
  address: {
    type: String,
    trim: true,
  },
  lat: {
    type: Number,
  },
  lon: {
    type: Number,
  },
  // the user's own rating, optional
  rating: {
    type: Number,
    min: 1,
    max: 5,
    validate: {
      validator: Number.isInteger,
      message: 'Rating must be a whole number from 1 to 5',
    },
  },
  notes: [noteSchema],
}, { timestamps: true });

// the same restaurant can't be saved twice in one list.
// only applies to tasks that have a placeId, so typed-in restaurants are not affected
taskSchema.index(
  { project: 1, placeId: 1 },
  { unique: true, partialFilterExpression: { placeId: { $type: 'string' } } },
);

const Task = model('Task', taskSchema);

export default Task;
