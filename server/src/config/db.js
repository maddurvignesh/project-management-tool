import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const require = createRequire(import.meta.url);
const Datastore = require('nedb-promises');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', '..', 'data');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export const users = Datastore.create({ filename: path.join(dataDir, 'users.db'), autoload: true });
export const projects = Datastore.create({ filename: path.join(dataDir, 'projects.db'), autoload: true });
export const tasks = Datastore.create({ filename: path.join(dataDir, 'tasks.db'), autoload: true });
export const comments = Datastore.create({ filename: path.join(dataDir, 'comments.db'), autoload: true });
export const notifications = Datastore.create({ filename: path.join(dataDir, 'notifications.db'), autoload: true });

users.ensureIndex({ fieldName: 'username', unique: true });
users.ensureIndex({ fieldName: 'email', unique: true });

export async function connectDB() {
  console.log('NeDB connected (file-based in ./data)');
}

const storeMap = {
  User: users,
  Project: projects,
  Task: tasks,
  Comment: comments,
  Notification: notifications,
};

function toObject(doc) {
  if (!doc) return null;
  return { ...doc };
}

// Map populate field names to storeMap keys (e.g. "owner" -> "User", "members" -> "User")
const fieldToModel = {
  owner: 'User',
  members: 'User',
  assignedTo: 'User',
  createdBy: 'User',
  project: 'Project',
  task: 'Task',
  comment: 'Comment',
  notification: 'Notification',
};

export async function populate(docOrDocs, fields) {
  if (!docOrDocs) return docOrDocs;
  const single = !Array.isArray(docOrDocs);
  const docs = single ? [docOrDocs] : docOrDocs;

  for (const field of Object.keys(fields)) {
    const select = fields[field];
    const refs = {};
const modelKey = fieldToModel[field] || field.charAt(0).toUpperCase() + field.slice(1);
    const db = storeMap[modelKey];

    const getSelectFields = (raw) => {
      if (!select || select === '') return raw;
      const fieldsArr = select.split(' ');
      const result = {};
      for (const f of fieldsArr) {
        if (raw[f] !== undefined) result[f] = raw[f];
      }
      return result;
    };

    const ids = new Set();
    for (const doc of docs) {
      const val = doc[field];
      if (Array.isArray(val)) {
        for (const id of val) ids.add(typeof id === 'object' ? id.toString() : id);
      } else if (val) {
        ids.add(typeof val === 'object' ? val.toString() : val);
      }
    }

    if (ids.size === 0) continue;

    const refDocs = await db.find({ _id: { $in: [...ids] } });
    for (const ref of refDocs) {
      refs[ref._id] = getSelectFields(toObject(ref));
    }

    for (const doc of docs) {
      const val = doc[field];
      if (Array.isArray(val)) {
        doc[field] = val.map(id => refs[typeof id === 'object' ? id.toString() : id] || id);
      } else if (val) {
        doc[field] = refs[typeof val === 'object' ? val.toString() : val] || val;
      }
    }
  }

  return single ? docs[0] : docs;
}
