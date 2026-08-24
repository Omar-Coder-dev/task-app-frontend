"use client";

import { useState } from "react";
import { TaskPriority } from "@/types/task";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";

interface TaskFormProps {
  onAddTask: (title: string, priority: TaskPriority) => void;
}

export default function TaskForm({ onAddTask }: TaskFormProps) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<TaskPriority>(TaskPriority.MEDIUM);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask(title, priority);
    setTitle("");
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 bg-slate-900/60 backdrop-blur-md border border-slate-800/80 rounded-2xl shadow-lg mb-6 space-y-3">
      <div className="flex gap-2">
        <Input
          placeholder="What needs to be done?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="flex-1 bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-500 focus:border-sky-500"
        />

        {/* Priority Dropdown with Explicit Dark Options */}
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as TaskPriority)}
          className="px-3 py-2 border border-slate-800 rounded-xl text-xs bg-slate-950 text-slate-200 font-semibold focus:outline-none focus:border-sky-500 cursor-pointer"
        >
          <option value={TaskPriority.LOW} className="bg-slate-900 text-emerald-400">🟢 Low Priority</option>
          <option value={TaskPriority.MEDIUM} className="bg-slate-900 text-amber-400">🟡 Medium Priority</option>
          <option value={TaskPriority.HIGH} className="bg-slate-900 text-rose-400">🔴 High Priority</option>
        </select>

        <Button type="submit" className="gap-2 font-semibold bg-sky-500 hover:bg-sky-600 text-white rounded-xl">
          <PlusCircle className="w-4 h-4" /> Add
        </Button>
      </div>
    </form>
  );
}