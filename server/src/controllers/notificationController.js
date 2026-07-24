import Notification from '../models/Notification.js';
import { populate, notifications } from '../config/db.js';

export async function getNotifications(req, res) {
  try {
    let all = await notifications.find({ recipient: req.user._id });
    all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    all = all.slice(0, 50);
    const populated = await populate(all, { relatedProject: '', relatedTask: '' });
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function markRead(req, res) {
  try {
    await Notification.updateMany(
      { recipient: req.user._id, _id: { $in: req.body.ids } },
      { $set: { read: true } }
    );
    res.json({ message: 'Marked as read' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function markAllRead(req, res) {
  try {
    await Notification.updateMany(
      { recipient: req.user._id, read: false },
      { $set: { read: true } }
    );
    res.json({ message: 'All marked as read' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}
