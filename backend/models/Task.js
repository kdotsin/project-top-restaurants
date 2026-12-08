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

const Task = model('Task', taskSchema);

export default Task;
