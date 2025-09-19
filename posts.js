import express from 'express';
import jwt from 'jsonwebtoken';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import User from '../models/User.js';
const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'secretkey';

const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ msg: 'No token' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (err) {
    return res.status(401).json({ msg: 'Invalid token' });
  }
};

// Create post
router.post('/', auth, async (req, res) => {
  const { content } = req.body;
  const post = await Post.create({ author: req.userId, content });
  res.json(post);
});

// Get feed
router.get('/', async (req, res) => {
  const posts = await Post.find().sort({ createdAt: -1 }).populate('author', 'username avatar').populate({
    path: 'comments',
    populate: { path: 'author', select: 'username' }
  });
  res.json(posts);
});

// Like/unlike
router.post('/:id/like', auth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ msg: 'Post not found' });
  const idx = post.likes.indexOf(req.userId);
  if (idx === -1) post.likes.push(req.userId);
  else post.likes.splice(idx, 1);
  await post.save();
  res.json(post);
});

// Comment
router.post('/:id/comment', auth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ msg: 'Post not found' });
  const comment = await Comment.create({ post: post._id, author: req.userId, text: req.body.text });
  post.comments.push(comment._id);
  await post.save();
  const populated = await Comment.findById(comment._id).populate('author', 'username');
  res.json(populated);
});

export default router;
