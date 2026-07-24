import { tasks } from '../config/db.js';

const Task = {
  async findById(id) {
    const task = await tasks.findOne({ _id: id });
    return task || null;
  },

  async findOne(query) {
    return tasks.findOne(query);
  },

  async find(query = {}) {
    return tasks.find(query);
  },

  async create(data) {
    const doc = {
      title: data.title,
      description: data.description || '',
      status: data.status || 'todo',
      priority: data.priority || 'medium',
      project: data.project,
      assignedTo: data.assignedTo || null,
      createdBy: data.createdBy,
      dueDate: data.dueDate || null,
      position: data.position ?? 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    return tasks.insert(doc);
  },

  async update(query, update) {
    return tasks.update(query, { $set: update }, {});
  },

  async remove(query) {
    return tasks.remove(query, {});
  },

  async findByIdAndDelete(id) {
    const task = await tasks.findOne({ _id: id });
    if (task) {
      await tasks.remove({ _id: id }, {});
      return task;
    }
    return null;
  },
};

export default Task;
