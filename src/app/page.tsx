"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ITask, TaskPriority, TaskStatus } from "@/types/task";
import { getTasks, createTask, updateTask, deleteTask } from "@/services/api";
import TaskCard from "@/components/TaskCard";
import TaskForm from "@/components/TaskForm";
import { ArrowUpDown, LogOut, User as UserIcon } from "lucide-react";

type SortOption = "newest" | "priority" | "status";

export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [tasks, setTasks] = useState<ITask[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | TaskStatus>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  useEffect(() => {
    // 1. Ensure this only runs on client browser
    if (typeof window === "undefined") return;

    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    // 2. If no token, redirect immediately and STOP execution
    if (!token) {
      router.push("/login");
      return;
    }

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (err) {
        console.error("Failed to parse user data:", err);
      }
    }

    // 3. Only fetch tasks AFTER verifying token exists
    fetchInitialTasks();
  }, [router]);

  const fetchInitialTasks = async () => {
    try {
      const data = await getTasks();
      setTasks(data);
    } catch (err) {
      console.error("Failed to fetch tasks:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  const handleAddTask = async (title: string, priority: TaskPriority) => {
    try {
      const newTask = await createTask({ title, priority });
      setTasks((prev) => [newTask, ...prev]);
    } catch (err) {
      console.error("Failed to create task:", err);
    }
  };

  const handleToggleComplete = async (id: string, currentStatus: boolean) => {
    try {
      const isCompleted = !currentStatus;
      const updated = await updateTask(id, {
        completed: isCompleted,
        status: isCompleted ? TaskStatus.COMPLETED : TaskStatus.PENDING,
      });
      setTasks((prev) => prev.map((t) => (t._id === id ? updated : t)));
    } catch (err) {
      console.error("Failed to update task:", err);
    }
  };

  const handleUpdateTask = async (id: string, updates: Partial<ITask>) => {
    try {
      const updated = await updateTask(id, updates);
      setTasks((prev) => prev.map((t) => (t._id === id ? updated : t)));
    } catch (err) {
      console.error("Failed to update task:", err);
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      console.error("Failed to delete task:", err);
    }
  };

  // Safe Filtering
  const filteredTasks = tasks.filter((t) => {
    const rawStatus = (t.status || (t.completed ? "completed" : "pending")).toLowerCase();
    if (filter === "all") return true;
    return rawStatus === filter.toLowerCase();
  });

  // Priority and Status Weight Calculations
  const priorityWeight: Record<string, number> = {
    [TaskPriority.HIGH]: 3,
    [TaskPriority.MEDIUM]: 2,
    [TaskPriority.LOW]: 1,
  };

  const statusWeight: Record<string, number> = {
    [TaskStatus.IN_PROGRESS]: 3,
    [TaskStatus.PENDING]: 2,
    [TaskStatus.COMPLETED]: 1,
  };

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === "priority") {
      return (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0);
    }
    if (sortBy === "status") {
      const statusA = (a.status || "pending").toLowerCase();
      const statusB = (b.status || "pending").toLowerCase();
      return (statusWeight[statusB] || 0) - (statusWeight[statusA] || 0);
    }
    return 0;
  });

  const activeCount = tasks.filter((t) => {
    const s = (t.status || "").toLowerCase();
    return s === "in_progress" || s === "in-progress" || s === "in progress";
  }).length;

  return (
    <main className="min-h-screen bg-[#090d16] text-slate-100 py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between border-b border-slate-800/80 pb-6 gap-4">
          <div>
            <div className="inline-block px-3 py-1 mb-2 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-500/10 text-sky-400 border border-sky-500/20">
              Dashboard 2026
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">Task Workspace</h1>
            <p className="text-xs text-slate-400 mt-1">
              Full-stack task management with live status tracking, sorting & filtering.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <UserIcon className="w-3.5 h-3.5 text-sky-400" />
                <span className="text-xs font-semibold text-slate-200">{user.name}</span>
                <button
                  onClick={handleLogout}
                  title="Logout"
                  className="ml-1 p-1 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="flex items-center gap-2 text-xs font-semibold">
              <div className="px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300">
                Total: <span className="text-white font-bold">{tasks.length}</span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400">
                Active: <span className="font-bold">{activeCount}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Task Form */}
        <TaskForm onAddTask={handleAddTask} />

        {/* Controls Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            {[
              { label: "All Tasks", value: "all" },
              { label: "Pending", value: TaskStatus.PENDING },
              { label: "In Progress", value: TaskStatus.IN_PROGRESS },
              { label: "Completed", value: TaskStatus.COMPLETED },
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => setFilter(tab.value as any)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  filter === tab.value
                    ? "bg-sky-500 text-white shadow-md shadow-sky-500/20"
                    : "bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800/80"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/60 border border-slate-800/80 shrink-0 self-start sm:self-auto">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs text-slate-400 font-medium">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-transparent text-xs text-slate-200 font-semibold focus:outline-none cursor-pointer"
            >
              <option value="newest" className="bg-slate-900 text-slate-200">Newest First</option>
              <option value="priority" className="bg-slate-900 text-slate-200">Priority (High → Low)</option>
              <option value="status" className="bg-slate-900 text-slate-200">Status (Active First)</option>
            </select>
          </div>
        </div>

        {/* Task List */}
        <div>
          {loading ? (
            <div className="p-12 text-center bg-slate-900/40 border border-slate-800/80 rounded-2xl backdrop-blur-md">
              <p className="text-slate-400 text-sm animate-pulse">Syncing tasks from server...</p>
            </div>
          ) : sortedTasks.length === 0 ? (
            <div className="p-12 text-center bg-slate-900/40 border border-slate-800/80 rounded-2xl backdrop-blur-md">
              <p className="text-slate-300 font-semibold text-sm">No tasks found</p>
              <p className="text-slate-500 text-xs mt-1">
                {filter === "all"
                  ? "Create a new task above to populate your workspace."
                  : `No tasks currently marked as "${filter}".`}
              </p>
            </div>
          ) : (
            sortedTasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onToggleComplete={handleToggleComplete}
                onUpdate={handleUpdateTask}
                onDelete={handleDeleteTask}
              />
            ))
          )}
        </div>
      </div>
    </main>
  );
}