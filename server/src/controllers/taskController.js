import Task from '../models/Task.js';
import Project from '../models/Project.js';
import Notification from '../models/Notification.js';
import { populate, tasks } from '../config/db.js';

export async function createTask(req, res) {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (!project.members.some(m => m.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Not a member' });
    }

    const allTasks = await tasks.find({ project: req.params.projectId });
    allTasks.sort((a, b) => (b.position || 0) - (a.position || 0));
    const maxPos = allTasks[0];
    const position = (maxPos?.position ?? -1) + 1;

    const task = await Task.create({
      ...req.body,
      project: req.params.projectId,
      createdBy: req.user._id,
      position,
    });

    if (task.assignedTo && task.assignedTo.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: task.assignedTo,
        type: 'task_assigned',
        message: `You were assigned to "${task.title}" in ${project.name}`,
        relatedProject: project._id,
        relatedTask: task._id,
      });
    }

    const populated = await populate(task, { assignedTo: 'username email', createdBy: 'username email' });
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function getTasks(req, res) {
  try {
    let all = await tasks.find({ project: req.params.projectId });
    all.sort((a, b) => (a.position || 0) - (b.position || 0));
    const populated = await populate(all, { assignedTo: 'username email', createdBy: 'username email' });
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function getTask(req, res) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const populated = await populate(task, { assignedTo: 'username email', createdBy: 'username email' });
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function updateTask(req, res) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const project = await Project.findById(task.project);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (!project.members.some(m => m.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Not a member' });
    }

    const allowed = ['title', 'description', 'status', 'priority', 'assignedTo', 'dueDate', 'position'];
    const update = {};
    for (const field of allowed) {
      if (req.body[field] !== undefined) {
        update[field] = req.body[field];
      }
    }
    update.updatedAt = new Date();
    await Task.update({ _id: req.params.id }, update);

    const updatedTask = await Task.findById(req.params.id);
    if (updatedTask.assignedTo && req.body.assignedTo &&
        updatedTask.assignedTo.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: updatedTask.assignedTo,
        type: 'task_assigned',
        message: `You were assigned to "${updatedTask.title}" in ${project.name}`,
        relatedProject: project._id,
        relatedTask: updatedTask._id,
      });
    }

    const populated = await populate(updatedTask, { assignedTo: 'username email', createdBy: 'username email' });
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function deleteTask(req, res) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const project = await Project.findById(task.project);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (!project.members.some(m => m.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Not a member' });
    }

    await Task.remove({ _id: req.params.id });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function moveTask(req, res) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const project = await Project.findById(task.project);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (!project.members.some(m => m.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Not a member' });
    }

    const { position, status } = req.body;
    const update = { updatedAt: new Date() };
    if (position !== undefined) update.position = position;
    if (status !== undefined) update.status = status;

    await Task.update({ _id: req.params.id }, update);

    const updatedTask = await Task.findById(req.params.id);
    const populated = await populate(updatedTask, { assignedTo: 'username email', createdBy: 'username email' });
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}
