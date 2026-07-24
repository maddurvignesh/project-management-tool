import { notifications } from '../config/db.js';

const Notification = {
  async find(query = {}) {
    return notifications.find(query);
  },

  async create(data) {
    const doc = {
      recipient: data.recipient,
      type: data.type,
      message: data.message,
      relatedProject: data.relatedProject || null,
      relatedTask: data.relatedTask || null,
      read: data.read || false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    return notifications.insert(doc);
  },

  async update(query, update, options = {}) {
    return notifications.update(query, update, { multi: options.multi ?? true });
  },

  async updateMany(query, update) {
    return notifications.update(query, update, { multi: true });
  },
};

export default Notification;
