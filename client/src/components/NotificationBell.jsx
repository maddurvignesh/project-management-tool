import { useState, useEffect, useRef } from 'react';
import { notifications as notifApi } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { IconBell, IconCheck } from './Icons';

export default function NotificationBell() {
  const socket = useSocket();
  const [notifs, setNotifs] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef();

  useEffect(() => {
    notifApi.list().then(setNotifs).catch(() => {});
  }, []);

  useEffect(() => {
    if (!socket) return;
    const handler = (n) => setNotifs((prev) => [n, ...prev]);
    socket.on('notification', handler);
    return () => socket.off('notification', handler);
  }, [socket]);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const unread = notifs.filter((n) => !n.read).length;

  const handleMarkAllRead = async () => {
    await notifApi.markAllRead();
    setNotifs(notifs.map((n) => ({ ...n, read: true })));
  };

  const typeIcon = {
    task_assigned: '📋',
    task_updated: '✏️',
    comment_added: '💬',
    member_added: '👋',
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
      >
        <IconBell className="w-5 h-5 text-[rgb(var(--color-text-secondary))]" />
        {unread > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center ring-2 ring-[rgb(var(--color-surface))]">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[rgb(var(--color-surface))] rounded-2xl shadow-xl border border-[rgb(var(--color-border))] z-50 scale-in origin-top-right">
          <div className="flex items-center justify-between p-4 border-b border-[rgb(var(--color-border))]">
            <h3 className="font-semibold text-sm">Notifications</h3>
            {unread > 0 && (
              <button onClick={handleMarkAllRead} className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
                <IconCheck className="w-3 h-3" /> Mark all read
              </button>
            )}
          </div>
          <div className="max-h-72 overflow-y-auto">
            {notifs.length === 0 ? (
              <div className="text-center py-8 px-4">
                <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gray-100 dark:bg-slate-700 flex items-center justify-center">
                  <IconBell className="w-6 h-6 text-gray-300 dark:text-slate-500" />
                </div>
                <p className="text-sm text-[rgb(var(--color-text-secondary))]">No notifications yet</p>
              </div>
            ) : (
              notifs.map((n) => (
                <div
                  key={n._id}
                  className={`flex items-start gap-3 p-4 border-b border-[rgb(var(--color-border))] last:border-b-0 transition-colors ${
                    !n.read ? 'bg-indigo-50/50 dark:bg-indigo-900/10' : ''
                  } hover:bg-gray-50 dark:hover:bg-slate-700/50 cursor-pointer`}
                >
                  <span className="text-lg shrink-0">{typeIcon[n.type] || '🔔'}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[rgb(var(--color-text))]">{n.message}</p>
                    <span className="text-[10px] text-[rgb(var(--color-text-secondary))] mt-0.5 block">
                      {new Date(n.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  {!n.read && <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0 mt-1.5" />}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
