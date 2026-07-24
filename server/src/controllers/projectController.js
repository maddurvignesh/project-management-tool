import Project from '../models/Project.js';
import { populate, projects } from '../config/db.js';

export async function createProject(req, res) {
  try {
    const { name, description } = req.body;
    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ message: 'Project name is required' });
    }
    const project = await Project.create({
      name,
      description,
      owner: req.user._id,
      members: [req.user._id],
    });
    const populated = await populate(project, { owner: 'username email', members: 'username email' });
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function getProjects(req, res) {
  try {
    let all = await projects.find({ members: req.user._id });
    all.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    const populated = await populate(all, { owner: 'username email', members: 'username email' });
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function getProject(req, res) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (!project.members.some(m => m.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Not a member' });
    }
    const populated = await populate(project, { owner: 'username email', members: 'username email' });
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function updateProject(req, res) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only owner can update' });
    }
    const update = {};
    if (req.body.name) update.name = req.body.name;
    if (req.body.description !== undefined) update.description = req.body.description;
    update.updatedAt = new Date();
    await Project.update({ _id: req.params.id }, update);
    const updated = await Project.findById(req.params.id);
    const populated = await populate(updated, { owner: 'username email', members: 'username email' });
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function deleteProject(req, res) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only owner can delete' });
    }
    await Project.deleteOne({ _id: req.params.id });
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function addMember(req, res) {
  try {
    const { userId } = req.body;
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only owner can add members' });
    }
    if (project.members.includes(userId)) {
      return res.status(400).json({ message: 'Already a member' });
    }
    project.members.push(userId);
    project.updatedAt = new Date();
    await Project.update({ _id: req.params.id }, { members: project.members, updatedAt: project.updatedAt });
    const populated = await populate(project, { owner: 'username email', members: 'username email' });
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function removeMember(req, res) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only owner can remove members' });
    }
    project.members = project.members.filter(m => m.toString() !== req.params.userId);
    project.updatedAt = new Date();
    await Project.update({ _id: req.params.id }, { members: project.members, updatedAt: project.updatedAt });
    const populated = await populate(project, { owner: 'username email', members: 'username email' });
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}
