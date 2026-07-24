import bcrypt from 'bcryptjs';
import { users } from '../config/db.js';

function toJSON(user) {
  if (!user) return null;
  const { password, ...rest } = user;
  return rest;
}

const User = {
  async findById(id) {
    const user = await users.findOne({ _id: id });
    return user || null;
  },

  async findOne(query) {
    const user = await users.findOne(query);
    return user || null;
  },

  async find(query = {}) {
    return users.find(query);
  },

  async create(data) {
    const password = await bcrypt.hash(data.password, 12);
    const doc = {
      username: data.username,
      email: data.email,
      password,
      avatar: data.avatar || '',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    return users.insert(doc);
  },

  async comparePassword(candidate, hashed) {
    return bcrypt.compare(candidate, hashed);
  },

  toJSON,
};

export default User;
