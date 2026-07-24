import { projects } from '../config/db.js';

const Project = {
  async findById(id) {
    const project = await projects.findOne({ _id: id });
    return project || null;
  },

  async findOne(query) {
    return projects.findOne(query);
  },

  async find(query = {}) {
    return projects.find(query);
  },

  async create(data) {
    const doc = {
      name: data.name,
      description: data.description || '',
      owner: data.owner,
      members: data.members || [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    return projects.insert(doc);
  },

  async update(query, update) {
    return projects.update(query, { $set: update }, {});
  },

  async remove(query) {
    return projects.remove(query, {});
  },

  async deleteOne(query) {
    return projects.remove(query, {});
  },
};

export default Project;
