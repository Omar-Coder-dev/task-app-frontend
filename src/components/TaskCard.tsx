"use client";

import { useState } from "react";
import { ITask, TaskPriority, TaskStatus } from "@/types/task";
import {
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Pencil,
  Trash2,
  X,
  Save,
} from "lucide-react";

interface TaskCardProps {
  task: ITask;
  onToggleComplete: (id: string, currentStatus: boolean) => void;
  onUpdate: (id: string, updates: Partial<ITask>) => void;
  onDelete: (id: string) => void;
}

export default function TaskCard({
  task,
  onToggleComplete,
  onUpdate,
  onDelete,
}: TaskCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [status, setStatus] = useState<TaskStatus>(task.status);

  const isCompleted = task.completed || task.status === TaskStatus.COMPLETED;

  const priorityColors = {
    [TaskPriority.LOW]: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    [TaskPriority.MEDIUM]: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    [TaskPriority.HIGH]: "text-rose-400 bg-rose-500/10 border-rose-500/20",
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onUpdate(task._id, {
      title: title.trim(),
      priority,
      status,
      completed: status === TaskStatus.COMPLETED,
    });

    setIsModalOpen(false);
  };

  return (
    <>
      {/* TASK CARD DISPLAY */}
      <div className="flex items-center justify-between p-4 mb-3 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md hover:border-slate-700/80 transition-all group">
        <div className="flex items-center gap-3.5 flex-1 min-w-0 mr-4">
          <button
            onClick={() => onToggleComplete(task._id, isCompleted)}
            className="text-slate-500 hover:text-sky-400 transition-colors shrink-0 focus:outline-none cursor-pointer"
          >
            {isCompleted ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <Circle className="w-5 h-5" />
            )}
          </button>

          <span
            className={`text-sm font-medium truncate ${
              isCompleted ? "line-through text-slate-500" : "text-slate-200"
            }`}
          >
            {task.title}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {/* Direct Interactive Status Dropdown */}
          <div className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-xl border border-slate-800 bg-slate-950/80">
            <Clock className="w-3.5 h-3.5 text-sky-400" />
            <select
              value={task.status || TaskStatus.PENDING}
              onChange={(e) => {
                const newStatus = e.target.value as TaskStatus;
                onUpdate(task._id, { status: newStatus });
              }}
              className="bg-transparent text-slate-300 capitalize text-xs font-medium focus:outline-none cursor-pointer"
            >
              <option value={TaskStatus.PENDING} className="bg-slate-900 text-slate-300">
                Pending
              </option>
              <option value={TaskStatus.IN_PROGRESS} className="bg-slate-900 text-sky-400">
                In Progress
              </option>
              <option value={TaskStatus.COMPLETED} className="bg-slate-900 text-emerald-400">
                Completed
              </option>
            </select>
          </div>

          {/* Priority Badge */}
          <div
            className={`flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider rounded-xl border ${
              priorityColors[task.priority] || priorityColors[TaskPriority.MEDIUM]
            }`}
          >
            <Flame className="w-3 h-3" />
            {task.priority}
          </div>

          {/* Edit Button (Opens Modal) */}
          <button
            onClick={() => {
              setTitle(task.title);
              setPriority(task.priority);
              setStatus(task.status || TaskStatus.PENDING);
              setIsModalOpen(true);
            }}
            className="p-1.5 text-slate-500 hover:text-sky-400 hover:bg-sky-500/10 rounded-lg transition-all focus:outline-none cursor-pointer"
            title="Edit Task Details"
          >
            <Pencil className="w-4 h-4" />
          </button>

          {/* Delete Button */}
          <button
            onClick={() => onDelete(task._id)}
            className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all focus:outline-none cursor-pointer"
            title="Delete Task"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* FULL EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-lg bg-[#0f172a] border border-slate-800 rounded-2xl p-6 shadow-2xl relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 p-1 rounded-lg hover:bg-slate-800 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-1">Edit Task Details</h3>
            <p className="text-xs text-slate-400 mb-6">
              Modify task title, status, and priority level.
            </p>

            <form onSubmit={handleSaveModal} className="space-y-4">
              {/* Title Field */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Task Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-sky-500 transition-colors"
                  placeholder="Enter task description..."
                  required
                />
              </div>

              {/* Status & Priority Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as TaskStatus)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500 cursor-pointer"
                  >
                    <option value={TaskStatus.PENDING}>Pending</option>
                    <option value={TaskStatus.IN_PROGRESS}>In Progress</option>
                    <option value={TaskStatus.COMPLETED}>Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500 cursor-pointer"
                  >
                    <option value={TaskPriority.LOW}>Low Priority</option>
                    <option value={TaskPriority.MEDIUM}>Medium Priority</option>
                    <option value={TaskPriority.HIGH}>High Priority</option>
                  </select>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-slate-900 border border-slate-800 hover:bg-slate-800 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-sky-500 hover:bg-sky-400 shadow-md shadow-sky-500/20 transition-all cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}