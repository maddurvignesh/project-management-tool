import { IconComment, IconUser, IconFlag } from './Icons';

const priorityColors = {
  low: 'bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-slate-300',
  medium: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  high: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
  urgent: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
};

const priorityIcon = {
  low: <IconFlag className="w-3 h-3" />,
  medium: <IconFlag className="w-3 h-3" />,
  high: <IconFlag className="w-3 h-3" />,
  urgent: <IconFlag className="w-3 h-3" />,
};

export default function TaskCard({ task, onOpen }) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

  return (
    <div
      className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-[rgb(var(--color-border))] p-3.5 cursor-pointer hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-600 transition-all duration-150 active:scale-[0.98] group"
      onClick={() => onOpen(task)}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h4 className="font-medium text-sm leading-snug">{task.title}</h4>
        <span className={`shrink-0 badge text-[10px] gap-1 ${priorityColors[task.priority] || priorityColors.medium}`}>
          {priorityIcon[task.priority]}
          {task.priority}
        </span>
      </div>

      {task.description && (
        <p className="text-xs text-[rgb(var(--color-text-secondary))] line-clamp-2 mb-2.5 leading-relaxed">
          {task.description}
        </p>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {task.assignedTo ? (
            <div className="flex items-center gap-1.5 text-xs text-[rgb(var(--color-text-secondary))]">
              <div
                className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[9px] font-bold"
                style={{ background: `hsl(${task.assignedTo.username.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % 360}, 60%, 55%)` }}
              >
                {task.assignedTo.username[0]?.toUpperCase()}
              </div>
              <span className="truncate max-w-[80px]">{task.assignedTo.username}</span>
            </div>
          ) : (
            <span className="text-xs text-[rgb(var(--color-text-secondary))] flex items-center gap-1">
              <IconUser className="w-3 h-3" /> Unassigned
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {task.dueDate && (
            <span className={`text-[10px] font-medium ${isOverdue ? 'text-red-500' : 'text-gray-400'}`}>
              {isOverdue ? '🔥 ' : ''}{new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
