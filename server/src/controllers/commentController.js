import Comment from '../models/Comment.js';
import Task from '../models/Task.js';
import Project from '../models/Project.js';
import Notification from '../models/Notification.js';
import { populate, comments } from '../config/db.js';

export async function createComment(req, res) {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const comment = await Comment.create({
      content: req.body.content,
      task: task._id,
      author: req.user._id,
    });

    const populated = await populate(comment, { author: 'username email' });

    const project = await Project.findById(task.project);
    if (task.assignedTo && task.assignedTo.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: task.assignedTo,
        type: 'comment_added',
        message: `${req.user.username} commented on "${task.title}" in ${project.name}`,
        relatedProject: project._id,
        relatedTask: task._id,
      });
    }

    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function getComments(req, res) {
  try {
    let all = await comments.find({ task: req.params.taskId });
    all.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    const populated = await populate(all, { author: 'username email' });
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function deleteComment(req, res) {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not your comment' });
    }
    await Comment.deleteOne({ _id: req.params.id });
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}
