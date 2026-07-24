import { useState, useEffect } from 'react';
import { tasks as tasksApi, comments as commentsApi } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import { IconX, IconTrash, IconCalendar, IconUser, IconFlag, IconComment } from './Icons';

export default function TaskModal({ task, projectId, onClose, onUpdate, onDelete, members }) {
  const socket = useSocket();
  const toast = useToast();
  const isNew = !task._id;
  const [title, setTitle] = useState(task.title || '');
  const [description, setDescription] = useState(task.description || '');
  const [status, setStatus] = useState(task.status || 'todo');
  const [priority, setPriority] = useState(task.priority || 'medium');
  const [assignedTo, setAssignedTo] = useState(task.assignedTo?._id || '');
  const [dueDate, setDueDate] = useState(task.dueDate ? task.dueDate.slice(0, 10) : '');
  const [commentList, setCommentList] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [saving, setSaving] = useState(false);
  const [createdTask, setCreatedTask] = useState(null);

  useEffect(() => {
    if (isNew) return;
    commentsApi.list(task._id).then(setCommentList).catch(() => {});
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [task._id, isNew]);

  useEffect(() => {
    if (!socket || isNew) return;
    const handler = (comment) => {
      if (comment.task === task._id) setCommentList((prev) => [...prev, comment]);
    };
    socket.on('new-comment', handler);
    return () => socket.off('new-comment', handler);
  }, [socket, task._id, isNew]);

  const handleSave = async (field, value) => {
    setSaving(true);
    try {
      if (isNew) {
        const created = await tasksApi.create(projectId, { title, description, status, priority, assignedTo: assignedTo || undefined, dueDate: dueDate || undefined, [field]: value });
        setCreatedTask(created);
        onUpdate(created);
        toast?.success('Task created');
      } else {
        const updated = await tasksApi.update(task._id, { [field]: value });
        onUpdate(updated);
        toast?.success('Task updated');
      }
    } catch (err) {
      toast?.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleBlurSave = async () => {
    if (isNew) return;
    const updates = {};
    if (title !== task.title) updates.title = title;
    if (description !== (task.description || '')) updates.description = description;
    if (Object.keys(updates).length === 0) return;
    setSaving(true);
    try {
      const updated = await tasksApi.update(task._id, updates);
      onUpdate(updated);
    } catch (err) {
      toast?.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const comment = await commentsApi.create(task._id, newComment);
      setCommentList([...commentList, comment]);
      if (socket) socket.emit('new-comment', { ...comment, task: task._id });
      setNewComment('');
    } catch (err) {
      toast?.error(err.message);
    }
  };

  const handleDelete = async () => {
    if (isNew) { onClose(); return; }
    if (!confirm('Delete this task? This cannot be undone.')) return;
    try {
      await tasksApi.delete(task._id);
      toast?.success('Task deleted');
      onDelete?.(task._id);
      onClose();
    } catch (err) {
      toast?.error(err.message);
    }
  };

  const statusOptions = [
    { value: 'todo', label: 'To Do', color: 'bg-gray-200 dark:bg-slate-600' },
    { value: 'in-progress', label: 'In Progress', color: 'bg-blue-200 dark:bg-blue-700' },
    { value: 'done', label: 'Done', color: 'bg-emerald-200 dark:bg-emerald-700' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[5vh] sm:pt-[10vh] pb-8 px-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-[rgb(var(--color-surface))] rounded-2xl shadow-2xl border border-[rgb(var(--color-border))] w-full max-w-2xl max-h-[85vh] flex flex-col scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start gap-3 p-5 pb-0">
          <div className="flex-1 min-w-0">
            <input
              className="text-xl font-bold w-full bg-transparent border-b-2 border-transparent focus:border-indigo-500 focus:outline-none pb-1 transition-colors"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleBlurSave}
              placeholder="Task title"
            />
            <p className="text-xs text-[rgb(var(--color-text-secondary))] mt-1.5">
              {isNew ? 'New task' : <>Created by {task.createdBy?.username || 'Unknown'} · {new Date(task.createdAt).toLocaleDateString()}</>}
            </p>
          </div>
          <div className="flex items-center gap-1">
            {!isNew && (
              <button onClick={handleDelete} className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/30 text-gray-400 hover:text-red-500 transition-colors" title="Delete task">
                <IconTrash className="w-4 h-4" />
              </button>
            )}
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-400 hover:text-gray-600 transition-colors" title="Close">
              <IconX className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* Meta grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[rgb(var(--color-text-secondary))]">Status</label>
              <select
                className="select-field mt-1 text-sm py-1.5"
                value={status}
                onChange={(e) => { setStatus(e.target.value); handleSave('status', e.target.value); }}
              >
                {statusOptions.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[rgb(var(--color-text-secondary))]">Priority</label>
              <select
                className="select-field mt-1 text-sm py-1.5"
                value={priority}
                onChange={(e) => { setPriority(e.target.value); handleSave('priority', e.target.value); }}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[rgb(var(--color-text-secondary))]">Assignee</label>
              <select
                className="select-field mt-1 text-sm py-1.5"
                value={assignedTo}
                onChange={(e) => { setAssignedTo(e.target.value); handleSave('assignedTo', e.target.value || null); }}
              >
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m._id} value={m._id}>{m.username}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[rgb(var(--color-text-secondary))]">Due Date</label>
              <input
                type="date"
                className="input-field mt-1 text-sm py-1.5"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                onBlur={(e) => handleSave('dueDate', e.target.value || null)}
              />
            </div>
          </div>

          {/* Description */}
          <div className="mb-5">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-[rgb(var(--color-text-secondary))] mb-1.5 block">Description</label>
            <textarea
              className="input-field text-sm resize-none"
              rows={3}
              placeholder="Add a description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={handleBlurSave}
            />
          </div>

          {/* Comments */}
          {!isNew && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <IconComment className="w-4 h-4 text-[rgb(var(--color-text-secondary))]" />
                <h4 className="font-semibold text-sm">Comments ({commentList.length})</h4>
              </div>

              <div className="space-y-3 mb-4 max-h-48 overflow-y-auto pr-1">
                {commentList.map((c) => (
                  <div key={c._id} className="flex gap-2.5">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0 mt-0.5"
                      style={{ background: `hsl(${c.author?.username?.split('').reduce((a, ch) => a + ch.charCodeAt(0), 0) % 360}, 55%, 55%)` }}
                    >
                      {c.author?.username?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{c.author?.username}</span>
                        <span className="text-[10px] text-[rgb(var(--color-text-secondary))]">
                          {new Date(c.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-sm text-[rgb(var(--color-text))] mt-0.5">{c.content}</p>
                    </div>
                  </div>
                ))}
                {commentList.length === 0 && (
                  <p className="text-sm text-[rgb(var(--color-text-secondary))] text-center py-4">No comments yet — start the conversation</p>
                )}
              </div>

              <form onSubmit={handleAddComment} className="flex gap-2">
                <input
                  className="input-field text-sm py-2"
                  placeholder="Write a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                />
                <button type="submit" disabled={!newComment.trim()} className="btn-primary text-sm py-2">Send</button>
              </form>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 px-5 py-3 border-t border-[rgb(var(--color-border))] flex items-center justify-between text-xs text-[rgb(var(--color-text-secondary))]">
          <span>{isNew ? 'Creating new task' : `Task ID: ${task._id.slice(-6).toUpperCase()}`}</span>
          <div className="flex items-center gap-3">
            {!isNew && <span>Updated {new Date(task.updatedAt).toLocaleDateString()}</span>}
            {saving && <span className="w-3 h-3 border-2 border-indigo-300 border-t-indigo-600 rounded-full animate-spin" />}
          </div>
        </div>
      </div>
    </div>
  );
}
