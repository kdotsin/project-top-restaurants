import e from 'express';
import mongoose from 'mongoose';
import Project from '../../models/Project.js';
import Task from '../../models/Task.js';
import { authMiddleware } from '../../utils/auth.js';

const router = e.Router();

// every project route needs a logged in user
router.use(authMiddleware);

// finds a project only if this user owns it, otherwise sends a 404 and returns null
async function findOwnedProject(req, res) {
  const projectId = req.params.projectId;

  // a badly formatted id would make findById throw, treat it as not found
  if (!mongoose.isValidObjectId(projectId)) {
    res.status(404).json({ message: 'List not found' });
    return null;
  }

  const project = await Project.findById(projectId);

  // 404 (not 403) for someone else's list, so we don't reveal that it exists
  if (!project || project.owner.toString() !== req.user._id) {
    res.status(404).json({ message: 'List not found' });
    return null;
  }

  return project;
}

router.get('/', async (req, res) => {
  try {
    // only the lists this user owns, newest first
    const projects = await Project.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json(projects);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not get lists' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, description } = req.body;

    // owner comes from the token, never from the request body
    const project = await Project.create({
      name,
      description,
      owner: req.user._id,
    });

    res.status(201).json(project);
  } catch (err) {
    res.status(400).json({ message: 'Could not create list', details: err.message });
  }
});

router.get('/:projectId', async (req, res) => {
  try {
    const project = await findOwnedProject(req, res);
    if (!project) return;

    res.json(project);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not get list' });
  }
});

router.put('/:projectId', async (req, res) => {
  try {
    const project = await findOwnedProject(req, res);
    if (!project) return;

    // only update the fields that were sent, and only these two
    const { name, description } = req.body;

    if (name !== undefined) {
      project.name = name;
    }
    if (description !== undefined) {
      project.description = description;
    }

    await project.save();
    res.json(project);
  } catch (err) {
    res.status(400).json({ message: 'Could not update list', details: err.message });
  }
});

router.delete('/:projectId', async (req, res) => {
  try {
    const project = await findOwnedProject(req, res);
    if (!project) return;

    // delete the list's restaurants first so none are left without a list
    await Task.deleteMany({ project: project._id });
    await project.deleteOne();
    res.json({ message: 'List deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not delete list' });
  }
});

router.get('/:projectId/tasks', async (req, res) => {
  try {
    // checking the list's owner is what protects the restaurants inside it
    const project = await findOwnedProject(req, res);
    if (!project) return;

    const tasks = await Task.find({ project: project._id }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not get restaurants' });
  }
});

router.post('/:projectId/tasks', async (req, res) => {
  try {
    const project = await findOwnedProject(req, res);
    if (!project) return;

    const { name, address, lat, lon } = req.body;
    let placeId = req.body.placeId;

    // a placeId means it was saved from search, otherwise it was typed in by hand
    let source = 'manual';
    if (placeId) {
      source = 'geoapify';
    } else {
      // don't store an empty placeId, or the duplicate check would treat "" as a real id
      placeId = undefined;
    }

    // project comes from the checked url, never from the request body
    const task = await Task.create({
      name,
      placeId,
      address,
      lat,
      lon,
      source,
      project: project._id,
    });

    res.status(201).json(task);
  } catch (err) {
    // 11000 is MongoDB's duplicate key error, from the (project, placeId) index
    if (err.code === 11000) {
      return res.status(400).json({ message: 'This restaurant is already in this list' });
    }
    res.status(400).json({ message: 'Could not add restaurant', details: err.message });
  }
});

export default router;
