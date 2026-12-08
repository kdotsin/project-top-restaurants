import e from 'express';
import mongoose from 'mongoose';
import Task from '../../models/Task.js';
import Project from '../../models/Project.js';
import { authMiddleware } from '../../utils/auth.js';

const router = e.Router();

// every task route needs a logged in user
router.use(authMiddleware);

// finds a task only if this user owns the list it belongs to, otherwise sends a 404 and returns null
async function findOwnedTask(req, res) {
  const taskId = req.params.taskId;

  // a badly formatted id would make findById throw, treat it as not found
  if (!mongoose.isValidObjectId(taskId)) {
    res.status(404).json({ message: 'Restaurant not found' });
    return null;
  }

  const task = await Task.findById(taskId);

  if (!task) {
    res.status(404).json({ message: 'Restaurant not found' });
    return null;
  }

  // a task has no owner of its own, so we check the owner of its list
  const project = await Project.findById(task.project);

  if (!project || project.owner.toString() !== req.user._id) {
    res.status(404).json({ message: 'Restaurant not found' });
    return null;
  }

  return task;
}

router.get('/:taskId', async (req, res) => {
  try {
    const task = await findOwnedTask(req, res);
    if (!task) return;

    res.json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not get restaurant' });
  }
});

router.put('/:taskId', async (req, res) => {
  try {
    const task = await findOwnedTask(req, res);
    if (!task) return;

    // only the name can be changed for now, never the project it belongs to
    const { name } = req.body;

    if (name !== undefined) {
      task.name = name;
    }

    await task.save();
    res.json(task);
  } catch (err) {
    res.status(400).json({ message: 'Could not update restaurant', details: err.message });
  }
});

router.delete('/:taskId', async (req, res) => {
  try {
    const task = await findOwnedTask(req, res);
    if (!task) return;

    await task.deleteOne();
    res.json({ message: 'Restaurant removed' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not remove restaurant' });
  }
});

export default router;
