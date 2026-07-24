import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { useSocket } from '../context/SocketContext';
import { auth as authApi, projects as projectsApi, tasks as tasksApi } from '../services/api';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import NotificationBell from '../components/NotificationBell';
import {
  IconPlus, IconSun, IconMoon, IconLogout, IconSearch,
  IconFilter, IconX, IconUser, IconArrowRight, IconMenu,
  IconActivity, IconMore
} from '../components/Icons';

const COLUMNS = [
  { key: 'todo', label: 'To Do', color: 'bg-gray-100 dark:bg-slate-800/50', dot: 'bg-gray-400' },
  { key: 'in-progress', label: 'In Progress', color: 'bg-blue-50 dark:bg-blue-900/20', dot: 'bg-blue-500' },
  { key: 'done', label: 'Done', color: 'bg-emerald-50 dark:bg-emerald-900/20', dot: 'bg-emerald-500' },
];

export default function Board({ projectId }) {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const toast = useToast();
  const socket = useSocket();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showNewTask, setShowNewTask] = useState(false);
  const [dragOver, setDragOver] = useState(null);
  const [search, setSearch] = useState('');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterAssignee, setFilterAssignee] = useState('all');
  const [showMembers, setShowMembers] = useState(false);
  const [addMemberEmail, setAddMemberEmail] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [draggedTask, setDraggedTask] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, t] = await Promise.all([
        projectsApi.get(projectId),
        tasksApi.list(projectId),
      ]);
      setProject(p);
      setTasks(t);
    } catch (err) {
      toast?.error('Failed to load project');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!socket || !projectId) return;
    socket.emit('join-project', projectId);
    return () => socket.emit('leave-project', projectId);
  }, [socket, projectId]);

  const filteredTasks = tasks.filter((t) => {
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterPriority !== 'all' && t.priority !== filterPriority) return false;
    if (filterAssignee !== 'all' && t.assignedTo?._id !== filterAssignee) return false;
    return true;
  });

  const tasksByStatus = (status) =>
    filteredTasks.filter((t) => t.status === status).sort((a, b) => a.position - b.position);

  const tasksByStatusAll = (status) =>
    tasks.filter((t) => t.status === status).sort((a, b) => a.position - b.position);

  const handleCreateTask = (created) => {
    setTasks([...tasks, created]);
    setShowNewTask(false);
  };

  const handleUpdateTask = (updated) => {
    setTasks(tasks.map((t) => (t._id === updated._id ? updated : t)));
    setSelectedTask(null);
  };

  const handleDeleteTask = (taskId) => {
    setTasks(tasks.filter((t) => t._id !== taskId));
    setSelectedTask(null);
  };

  const handleDragStart = (e, task) => {
    setDraggedTask(task);
    e.dataTransfer.setData('taskId', task._id);
    e.currentTarget.classList.add('opacity-50');
  };

  const handleDragEnd = (e) => {
    setDraggedTask(null);
    setDragOver(null);
    e.currentTarget.classList.remove('opacity-50');
  };

  const handleDrop = async (e, newStatus) => {
    e.preventDefault();
    setDragOver(null);
    const taskId = e.dataTransfer.getData('taskId');
    const task = tasks.find((t) => t._id === taskId);
    if (!task || task.status === newStatus) return;
    try {
      const updated = await tasksApi.update(taskId, { status: newStatus });
      setTasks(tasks.map((t) => (t._id === updated._id ? updated : t)));
      toast?.success(`Moved to ${COLUMNS.find(c => c.key === newStatus)?.label}`);
    } catch (err) {
      toast?.error('Failed to move task');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!addMemberEmail.trim()) return;
    try {
      const users = await authApi.search(addMemberEmail);
      if (users.length === 0) { toast?.error('No user found with that email'); return; }
      const updated = await projectsApi.addMember(projectId, users[0]._id);
      setProject(updated);
      setAddMemberEmail('');
      toast?.success(`Added ${users[0].username} to project`);
    } catch (err) {
      toast?.error(err.message);
    }
  };

  const handleRemoveMember = async (memberId) => {
    try {
      const updated = await projectsApi.removeMember(projectId, memberId);
      setProject(updated);
      toast?.success('Member removed');
    } catch (err) {
      toast?.error(err.message);
    }
  };

  const isOwner = project?.owner?._id === user?._id;

  if (loading) {
    return (
      <div className="min-h-screen bg-[rgb(var(--color-bg))] p-8">
        <div className="max-w-7xl mx-auto">
          <div className="skeleton h-8 w-48 mb-6" />
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="card p-4">
                <div className="skeleton h-5 w-24 mb-4" />
                <div className="skeleton h-24 w-full mb-2" />
                <div className="skeleton h-24 w-full mb-2" />
                <div className="skeleton h-24 w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[rgb(var(--color-bg))] overflow-hidden">
      {/* Header */}
      <header className="shrink-0 bg-[rgb(var(--color-surface))]/80 backdrop-blur-xl border-b border-[rgb(var(--color-border))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => window.location.href = '/'}
                className="shrink-0 w-8 h-8 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center text-white"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </button>
              <div className="min-w-0">
                <h1 className="font-bold text-lg truncate">{project?.name || 'Project'}</h1>
                <p className="text-xs text-[rgb(var(--color-text-secondary))] truncate">{project?.description || ''}</p>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-2">
              <NotificationBell />
              <button onClick={toggle} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
                {dark ? <IconSun /> : <IconMoon />}
              </button>
              <button onClick={() => setShowMembers(!showMembers)} className="btn-ghost text-sm flex items-center gap-1.5">
                <IconUser className="w-4 h-4" />
                <span>{project?.members?.length || 0}</span>
              </button>
              <div className="flex items-center gap-2 pl-3 border-l border-[rgb(var(--color-border))]">
                <div className="w-7 h-7 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                  {user?.username?.[0]?.toUpperCase()}
                </div>
                <button onClick={logout} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-gray-400 hover:text-red-500 transition-colors" title="Logout">
                  <IconLogout className="w-4 h-4" />
                </button>
              </div>
            </div>

            <button className="sm:hidden p-1" onClick={() => setMenuOpen(!menuOpen)}>
              <IconMenu />
            </button>
          </div>

          {/* Tools bar */}
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <div className="relative flex-1 max-w-xs">
              <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                className="input-field pl-9 py-2 text-sm"
                placeholder="Search tasks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  <IconX className="w-4 h-4" />
                </button>
              )}
            </div>
            <select className="select-field py-2 text-sm w-auto" value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
              <option value="all">All Priority</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
            <select className="select-field py-2 text-sm w-auto" value={filterAssignee} onChange={(e) => setFilterAssignee(e.target.value)}>
              <option value="all">All Members</option>
              <option value="">Unassigned</option>
              {project?.members?.map((m) => (
                <option key={m._id} value={m._id}>{m.username}</option>
              ))}
            </select>
            <button onClick={() => setShowNewTask(true)} className="btn-primary flex items-center gap-1.5 text-sm py-2">
              <IconPlus className="w-4 h-4" /> Add Task
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="sm:hidden border-t border-[rgb(var(--color-border))] p-4 flex flex-wrap gap-3 animate-fade-in">
            <NotificationBell />
            <button onClick={toggle} className="btn-ghost p-2">{dark ? <IconSun /> : <IconMoon />}</button>
            <button onClick={() => setShowMembers(!showMembers)} className="btn-ghost text-sm">Members ({project?.members?.length})</button>
            <button onClick={logout} className="btn-ghost text-red-500 text-sm flex items-center gap-1"><IconLogout className="w-4 h-4" /> Logout</button>
          </div>
        )}
      </header>

      {/* Members panel */}
      {showMembers && (
        <div className="shrink-0 border-b border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))] animate-slide-up">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-sm">Project Members</h3>
              <button onClick={() => setShowMembers(false)} className="text-gray-400 hover:text-gray-600"><IconX className="w-4 h-4" /></button>
            </div>
            <div className="flex flex-wrap gap-2 mb-3">
              {project?.members?.map((m) => (
                <div key={m._id} className="flex items-center gap-2 bg-gray-100 dark:bg-slate-700 rounded-full px-3 py-1.5 text-sm">
                  <div className="w-6 h-6 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white text-[10px] font-bold">
                    {m.username?.[0]?.toUpperCase()}
                  </div>
                  <span>{m.username}</span>
                  {m._id === project?.owner?._id && <span className="text-[10px] text-indigo-500 font-medium">(Owner)</span>}
                  {isOwner && m._id !== user?._id && (
                    <button onClick={() => handleRemoveMember(m._id)} className="text-gray-400 hover:text-red-500 ml-1">
                      <IconX className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {isOwner && (
              <form onSubmit={handleAddMember} className="flex gap-2">
                <input
                  className="input-field py-1.5 text-sm flex-1 max-w-xs"
                  placeholder="Enter member email..."
                  value={addMemberEmail}
                  onChange={(e) => setAddMemberEmail(e.target.value)}
                />
                <button type="submit" className="btn-primary text-sm py-1.5">Add</button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* New task modal */}
      {showNewTask && (
        <TaskModal
          task={{}}
          projectId={projectId}
          onClose={() => setShowNewTask(false)}
          onUpdate={handleCreateTask}
          members={project?.members || []}
        />
      )}

      {/* Board columns */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden">
        <div className="h-full max-w-7xl mx-auto px-4 sm:px-6 py-6 flex gap-4 min-h-0" style={{ minWidth: '600px' }}>
          {COLUMNS.map((col) => {
            const items = tasksByStatus(col.key);
            const total = tasksByStatusAll(col.key).length;
            return (
              <div key={col.key} className="flex-1 flex flex-col min-h-0 min-w-[280px]">
                <div className="flex items-center gap-2 mb-3 shrink-0">
                  <span className={`w-2 h-2 rounded-full ${col.dot}`} />
                  <h3 className="font-semibold text-sm uppercase tracking-wide text-[rgb(var(--color-text-secondary))]">{col.label}</h3>
                  <span className="text-xs text-[rgb(var(--color-text-secondary))] font-mono ml-auto">
                    {items.length}/{total}
                  </span>
                </div>

                <div
                  className={`flex-1 rounded-2xl p-3 overflow-y-auto transition-all duration-200 ${col.color} ${
                    dragOver === col.key ? 'ring-2 ring-indigo-500/50 scale-[1.01]' : ''
                  } ${draggedTask ? 'min-h-[200px]' : ''}`}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(col.key); }}
                  onDragLeave={() => setDragOver(null)}
                  onDrop={(e) => handleDrop(e, col.key)}
                >
                  <div className="space-y-2">
                    {items.map((task, i) => (
                      <div
                        key={task._id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task)}
                        onDragEnd={handleDragEnd}
                        className="slide-up"
                        style={{ animationDelay: `${i * 30}ms` }}
                      >
                        <TaskCard task={task} onOpen={setSelectedTask} />
                      </div>
                    ))}
                    {items.length === 0 && (
                      <div className="flex flex-col items-center justify-center py-8 text-center">
                        <div className="w-10 h-10 rounded-xl bg-white/50 dark:bg-slate-700/50 flex items-center justify-center mb-2">
                          <svg className="w-5 h-5 text-gray-300 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                        </div>
                        <p className="text-xs text-[rgb(var(--color-text-secondary))]">
                          {search || filterPriority !== 'all' || filterAssignee !== 'all' ? 'No matching tasks' : 'No tasks yet'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Task modal */}
      {selectedTask && (
        <TaskModal
          task={selectedTask}
          projectId={projectId}
          onClose={() => setSelectedTask(null)}
          onUpdate={handleUpdateTask}
          onDelete={handleDeleteTask}
          members={project?.members || []}
        />
      )}
    </div>
  );
}
