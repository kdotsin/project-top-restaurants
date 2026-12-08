import e from 'express';
import User from '../../models/User.js';
import Project from '../../models/Project.js';
import Task from '../../models/Task.js';
import { signToken, authMiddleware } from '../../utils/auth.js';

const router = e.Router();

router.post('/register', async (req, res) => {
  try {
    // only take the fields we expect, never the whole req.body
    const { username, email, password } = req.body;

    const user = await User.create({ username, email, password });

    const payload = {
      _id: user._id,
      username: user.username,
      email: user.email,
    };

    const token = signToken(user);
    res.status(201).json({ token, user: payload });
  } catch (err) {
    // 11000 is MongoDB's duplicate key error (username or email already taken)
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Username or email is already in use' });
    }
    res.status(400).json({ message: 'Could not create user', details: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // password has select: false, so we have to ask for it here
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    // same message for both cases so nobody can tell which emails have accounts
    if (!user) {
      return res.status(400).json({ message: 'Incorrect email or password' });
    }

    const correctPw = await user.isCorrectPassword(password);

    if (!correctPw) {
      return res.status(400).json({ message: 'Incorrect email or password' });
    }

    const payload = {
      _id: user._id,
      username: user.username,
      email: user.email,
    };

    const token = signToken(user);
    res.json({ token, user: payload });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not log in' });
  }
});

// the user id always comes from the token, never from the request
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not get user' });
  }
});

router.put('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // only update the fields that were sent, and only these three
    const { username, email, password } = req.body;

    if (username !== undefined) {
      user.username = username;
    }
    if (email !== undefined) {
      user.email = email;
    }
    if (password !== undefined) {
      user.password = password;
    }

    // save() (not findByIdAndUpdate) so the pre-save hook hashes a new password
    await user.save();

    const payload = {
      _id: user._id,
      username: user.username,
      email: user.email,
    };

    // new token because the old one still has the old username and email inside
    const token = signToken(user);
    res.json({ token, user: payload });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Username or email is already in use' });
    }
    res.status(400).json({ message: 'Could not update user', details: err.message });
  }
});

router.delete('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // find this user's lists so we can delete the restaurants inside them first
    const projects = await Project.find({ owner: user._id });

    const projectIds = [];
    for (const project of projects) {
      projectIds.push(project._id);
    }

    await Task.deleteMany({ project: { $in: projectIds } });
    await Project.deleteMany({ owner: user._id });
    await user.deleteOne();

    res.json({ message: 'Account deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not delete account' });
  }
});

export default router;
