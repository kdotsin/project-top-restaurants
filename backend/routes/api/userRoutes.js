import e from 'express';
import User from '../../models/User.js';
import { signToken } from '../../utils/auth.js';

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

export default router;
