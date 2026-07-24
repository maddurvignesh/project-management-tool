import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { JWT_SECRET } from '../config/env.js';

function generateToken(user) {
  return jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
}

export async function register(req, res) {
  try {
    const { username, email, password } = req.body;
    const existing = await User.findOne({
      $or: [{ email }, { username }],
    });
    if (existing) {
      return res.status(400).json({ message: 'Username or email already taken' });
    }
    const user = await User.create({ username, email, password });
    const token = generateToken(user);
    res.status(201).json({ token, user: User.toJSON(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await User.comparePassword(password, user.password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const token = generateToken(user);
    res.json({ token, user: User.toJSON(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function getMe(req, res) {
  res.json(User.toJSON(req.user));
}

export async function searchUsers(req, res) {
  try {
    const { q } = req.query;
    if (!q) return res.json([]);
    const users = await User.find({
      $or: [
        { username: new RegExp(q, 'i') },
        { email: new RegExp(q, 'i') },
      ],
    });
    res.json(users.map(User.toJSON));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}
