import { comments } from '../config/db.js';

const Comment = {
  async findById(id) {
    const comment = await comments.findOne({ _id: id });
    return comment || null;
  },

  async find(query = {}) {
    return comments.find(query);
  },

  async create(data) {
    const doc = {
      content: data.content,
      task: data.task,
      author: data.author,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    return comments.insert(doc);
  },

  async remove(query) {
    return comments.remove(query, {});
  },

  async deleteOne(query) {
    return comments.remove(query, {});
  },
};

export default Comment;
