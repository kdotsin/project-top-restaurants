import e from 'express';
import Project from '../../models/Project.js';
import { authMiddleware } from '../../utils/auth.js';

const router = e.Router();

// every project route needs a logged in user
router.use(authMiddleware);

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

export default router;
