import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { projects as projectsApi } from '../services/api';
import NotificationBell from '../components/NotificationBell';
import {
  IconPlus, IconSun, IconMoon, IconLogout, IconGrid,
  IconClipboard, IconUser, IconArrowRight, IconX, IconMenu
} from '../components/Icons';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const toast = useToast();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    projectsApi.list()
      .then(setProjects)
      .catch(() => toast?.error('Failed to load projects'))
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const p = await projectsApi.create({ name, description });
      setProjects([p, ...projects]);
      setShowCreate(false);
      setName('');
      setDescription('');
      toast?.success(`Project "${p.name}" created!`);
    } catch (err) {
      toast?.error(err.message);
    }
  };

  const handleDelete = async (id, projName) => {
    if (!confirm(`Delete "${projName}"? This cannot be undone.`)) return;
    try {
      await projectsApi.delete(id);
      setProjects(projects.filter((p) => p._id !== id));
      toast?.success('Project deleted');
    } catch (err) {
      toast?.error(err.message);
    }
  };

  const totalTasks = projects.reduce((s, p) => s + (p.taskCount || 0), 0);
  const totalMembers = new Set(projects.flatMap((p) => p.members?.map((m) => m._id) || [])).size;

  return (
    <div className="min-h-screen bg-[rgb(var(--color-bg))]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[rgb(var(--color-surface))]/80 backdrop-blur-xl border-b border-[rgb(var(--color-border))]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-sm">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
            <span className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">TaskFlow</span>
          </div>

          <div className="hidden sm:flex items-center gap-3">
            <NotificationBell />
            <button onClick={toggle} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
              {dark ? <IconSun /> : <IconMoon />}
            </button>
            <div className="flex items-center gap-2 pl-3 border-l border-[rgb(var(--color-border))]">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                {user?.username?.[0]?.toUpperCase()}
              </div>
              <span className="text-sm font-medium text-[rgb(var(--color-text))]">{user?.username}</span>
              <button onClick={logout} className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/30 text-gray-400 hover:text-red-500 transition-colors" title="Logout">
                <IconLogout />
              </button>
            </div>
          </div>

          <button className="sm:hidden p-2" onClick={() => setMenuOpen(!menuOpen)}>
            <IconMenu />
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="sm:hidden border-t border-[rgb(var(--color-border))] p-4 flex flex-col gap-3 animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                {user?.username?.[0]?.toUpperCase()}
              </div>
              <span className="text-sm font-medium">{user?.username}</span>
            </div>
            <div className="flex items-center gap-2">
              <NotificationBell />
              <button onClick={toggle} className="btn-ghost p-2">{dark ? <IconSun /> : <IconMoon />}</button>
              <button onClick={logout} className="btn-ghost text-red-500 flex items-center gap-2"><IconLogout /> Logout</button>
            </div>
          </div>
        )}
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Welcome + Stats */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Your Projects</h1>
            <p className="text-[rgb(var(--color-text-secondary))] mt-1">Manage and collaborate on your team projects</p>
          </div>
          <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2 self-start">
            <IconPlus /> New Project
          </button>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Projects', value: projects.length, icon: <IconClipboard />, color: 'from-indigo-500 to-indigo-600' },
            { label: 'Members', value: totalMembers, icon: <IconUser />, color: 'from-emerald-500 to-emerald-600' },
            { label: 'Tasks', value: totalTasks, icon: <IconGrid />, color: 'from-amber-500 to-amber-600' },
            { label: 'Active', value: projects.filter(p => p.updatedAt && Date.now() - new Date(p.updatedAt).getTime() < 86400000).length, icon: <IconArrowRight />, color: 'from-purple-500 to-purple-600' },
          ].map((stat, i) => (
            <div key={i} className="card p-4 slide-up" style={{ animationDelay: `${i * 70}ms` }}>
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-white mb-3`}>
                {stat.icon}
              </div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs text-[rgb(var(--color-text-secondary))] mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Create form */}
        {showCreate && (
          <form onSubmit={handleCreate} className="card p-6 mb-6 slide-up border-indigo-200 dark:border-indigo-800">
            <h3 className="font-semibold text-lg mb-1">Create New Project</h3>
            <p className="text-sm text-[rgb(var(--color-text-secondary))] mb-4">Set up a new workspace for your team</p>
            <input
              className="input-field mb-3"
              placeholder="Project name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
            <textarea
              className="input-field mb-4"
              placeholder="Brief description of your project..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
            <div className="flex gap-2">
              <button type="submit" className="btn-primary">Create Project</button>
              <button type="button" onClick={() => setShowCreate(false)} className="btn-ghost">Cancel</button>
            </div>
          </form>
        )}

        {/* Project grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card p-5">
                <div className="skeleton h-5 w-3/4 mb-3" />
                <div className="skeleton h-3 w-full mb-2" />
                <div className="skeleton h-3 w-2/3 mb-4" />
                <div className="flex justify-between">
                  <div className="skeleton h-4 w-20" />
                  <div className="skeleton h-4 w-16" />
                </div>
              </div>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/40 dark:to-purple-900/40 flex items-center justify-center">
              <svg className="w-10 h-10 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-1">No projects yet</h3>
            <p className="text-[rgb(var(--color-text-secondary))] text-sm mb-4">Create your first project to get started</p>
            <button onClick={() => setShowCreate(true)} className="btn-primary">+ Create Project</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((p, i) => (
              <div key={p._id} className="card p-5 hover:shadow-lg group slide-up" style={{ animationDelay: `${i * 50}ms` }}>
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
                    {p.name[0]?.toUpperCase()}
                  </div>
                  {p.owner?._id === user?._id && (
                    <button
                      onClick={() => handleDelete(p._id, p.name)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-gray-400 hover:text-red-500 transition-all"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                </div>
                <h3
                  className="font-semibold text-lg cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  onClick={() => window.location.href = `/project/${p._id}`}
                >
                  {p.name}
                </h3>
                <p className="text-sm text-[rgb(var(--color-text-secondary))] mt-1 line-clamp-2 min-h-[2.5rem]">
                  {p.description || 'No description'}
                </p>
                <div className="mt-4 pt-4 border-t border-[rgb(var(--color-border))] flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-sm text-[rgb(var(--color-text-secondary))]">
                    <IconUser className="w-3.5 h-3.5" />
                    <span>{p.members?.length || 0}</span>
                  </div>
                  <button
                    onClick={() => window.location.href = `/project/${p._id}`}
                    className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    Open Board <IconArrowRight />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
