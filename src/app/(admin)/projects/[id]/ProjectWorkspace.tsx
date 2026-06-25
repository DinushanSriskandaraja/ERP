'use client';

import React, { useEffect, useState } from 'react';
import {
  FolderKanban,
  Plus,
  Calendar,
  CheckSquare,
  Users,
  ChevronRight,
  Trash2,
  Loader2,
  CheckSquare2,
  Square,
  ListTodo,
} from 'lucide-react';

interface SubTask {
  _id?: string;
  title: string;
  completed: boolean;
}

interface Task {
  _id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'review' | 'completed';
  assigneeId?: {
    _id: string;
    name: string;
    role: string;
  };
  dueDate?: string;
  subtasks: SubTask[];
}

interface Project {
  _id: string;
  name: string;
  description: string;
  clientId?: {
    companyName: string;
  };
  employees?: {
    _id: string;
    name: string;
    role: string;
  }[];
}

interface Employee {
  _id: string;
  name: string;
  role: string;
}

export default function ProjectWorkspace({ projectId }: { projectId: string }) {
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals & Active selectors
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [draggedOverCol, setDraggedOverCol] = useState<string | null>(null);

  // Form states (Task creation)
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskSubtasks, setTaskSubtasks] = useState<string[]>(['']);
  const [submittingTask, setSubmittingTask] = useState(false);

  // Inline subtask addition in detail modal
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  useEffect(() => {
    fetchWorkspaceData();
  }, [projectId]);

  const fetchWorkspaceData = async () => {
    try {
      const [projRes, tasksRes, empRes] = await Promise.all([
        fetch(`/api/projects/${projectId}`),
        fetch(`/api/projects/${projectId}/tasks`),
        fetch('/api/employees'),
      ]);

      const projData = await projRes.json();
      const tasksData = await tasksRes.json();
      const empData = await empRes.json();

      setProject(projData);
      setTasks(Array.isArray(tasksData) ? tasksData : []);
      setEmployees(Array.isArray(empData) ? empData : []);
      
      if (selectedTask) {
        const refreshedTask = tasksData.find((t: Task) => t._id === selectedTask._id);
        if (refreshedTask) setSelectedTask(refreshedTask);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTaskStatus = async (taskId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      await fetchWorkspaceData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleSubtask = async (task: Task, subtaskIndex: number) => {
    const updatedSubtasks = [...task.subtasks];
    updatedSubtasks[subtaskIndex].completed = !updatedSubtasks[subtaskIndex].completed;

    try {
      const res = await fetch(`/api/tasks/${task._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subtasks: updatedSubtasks }),
      });
      if (!res.ok) throw new Error('Failed to toggle subtask');
      await fetchWorkspaceData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSubtaskInline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask || !newSubtaskTitle.trim()) return;

    const updatedSubtasks = [...selectedTask.subtasks, { title: newSubtaskTitle.trim(), completed: false }];
    try {
      const res = await fetch(`/api/tasks/${selectedTask._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subtasks: updatedSubtasks }),
      });
      if (!res.ok) throw new Error('Failed to add subtask');
      setNewSubtaskTitle('');
      await fetchWorkspaceData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete task');
      setSelectedTask(null);
      await fetchWorkspaceData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddTaskInput = () => {
    setTaskSubtasks([...taskSubtasks, '']);
  };

  const handleRemoveTaskInput = (index: number) => {
    const next = [...taskSubtasks];
    next.splice(index, 1);
    setTaskSubtasks(next);
  };

  const handleSubtaskStringChange = (index: number, val: string) => {
    const next = [...taskSubtasks];
    next[index] = val;
    setTaskSubtasks(next);
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle) return;

    setSubmittingTask(true);
    // filter empty strings
    const subtaskArray = taskSubtasks
      .filter((s) => s.trim() !== '')
      .map((s) => ({ title: s, completed: false }));

    try {
      const res = await fetch(`/api/projects/${projectId}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: taskTitle,
          description: taskDesc,
          assigneeId: assigneeId || undefined,
          dueDate: taskDueDate || undefined,
          subtasks: subtaskArray,
        }),
      });

      if (!res.ok) throw new Error('Failed to create task');

      // Reset
      setTaskTitle('');
      setTaskDesc('');
      setAssigneeId('');
      setTaskDueDate('');
      setTaskSubtasks(['']);
      setShowAddTaskModal(false);
      await fetchWorkspaceData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingTask(false);
    }
  };

  // Filter tasks into columns
  const getTasksByStatus = (status: Task['status']) => {
    return tasks.filter((t) => t.status === status);
  };

  const getSubtaskRatio = (task: Task) => {
    if (task.subtasks.length === 0) return null;
    const completed = task.subtasks.filter((s) => s.completed).length;
    return `${completed}/${task.subtasks.length}`;
  };

  const getSubtaskPercent = (task: Task) => {
    if (task.subtasks.length === 0) return 0;
    const completed = task.subtasks.filter((s) => s.completed).length;
    return Math.round((completed / task.subtasks.length) * 100);
  };

  const columns = [
    { key: 'todo', label: 'Todo', color: 'border-t-blue-500 bg-blue-50/5 dark:bg-stone-900/10' },
    { key: 'in_progress', label: 'In Progress', color: 'border-t-amber-500 bg-amber-50/5 dark:bg-stone-900/10' },
    { key: 'review', label: 'In Review', color: 'border-t-purple-500 bg-purple-50/5 dark:bg-stone-900/10' },
    { key: 'completed', label: 'Completed', color: 'border-t-emerald-500 bg-emerald-50/5 dark:bg-stone-900/10' },
  ] as const;

  if (loading) {
    return (
      <div className="flex flex-col gap-6 animate-pulse">
        <div className="h-10 w-64 bg-border rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-96 bg-card border border-border rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <FolderKanban size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground tracking-tight">
              {project?.name || 'Project Board'}
            </h1>
            <p className="text-xs text-muted-foreground">
              Client: {project?.clientId?.companyName || 'Corporate Account'}
            </p>
            {project?.employees && project.employees.length > 0 && (
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider">Team:</span>
                <div className="flex flex-wrap gap-1">
                  {project.employees.map((emp) => (
                    <span key={emp._id} className="px-1.5 py-0.5 rounded-lg bg-secondary text-[10px] font-bold text-secondary-foreground" title={emp.role}>
                      {emp.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        <button
          onClick={() => setShowAddTaskModal(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md shadow-primary/20 hover:opacity-90 transition-opacity"
        >
          <Plus size={16} />
          <span>Create Task</span>
        </button>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
        {columns.map((col) => {
          const colTasks = getTasksByStatus(col.key);
          const isOver = draggedOverCol === col.key;
          return (
            <div
              key={col.key}
              onDragOver={(e) => e.preventDefault()}
              onDragEnter={() => setDraggedOverCol(col.key)}
              onDragLeave={() => setDraggedOverCol(null)}
              onDrop={(e) => {
                e.preventDefault();
                const taskId = e.dataTransfer.getData('text/plain');
                if (taskId) {
                  handleUpdateTaskStatus(taskId, col.key);
                }
                setDraggedOverCol(null);
              }}
              className={`border-t-4 ${col.color} border-x border-b border-border/80 p-4 rounded-2xl flex flex-col min-h-[500px] shadow-inner transition-all duration-200 ${
                isOver ? 'bg-primary/5 border-primary border-dashed scale-[1.01]' : ''
              }`}
            >
              <div className="flex justify-between items-center mb-4">
                <span className="font-bold text-sm text-foreground uppercase tracking-wide">
                  {col.label}
                </span>
                <span className="h-5 w-5 rounded-full bg-secondary text-secondary-foreground text-xs font-bold flex items-center justify-center">
                  {colTasks.length}
                </span>
              </div>

              {/* Tasks mapping inside column */}
              <div className="space-y-3 flex-1 overflow-y-auto">
                {colTasks.map((task) => {
                  const ratio = getSubtaskRatio(task);
                  const pct = getSubtaskPercent(task);
                  return (
                    <div
                      key={task._id}
                      draggable={true}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', task._id);
                      }}
                      className="bg-card border border-border p-4 rounded-xl cursor-grab active:cursor-grabbing hover:shadow-md hover:-translate-y-0.5 transition-all space-y-3 group"
                    >
                      <div onClick={() => setSelectedTask(task)}>
                        <h3 className="font-bold text-sm text-foreground group-hover:text-primary transition-colors leading-tight">
                          {task.title}
                        </h3>
                        {task.description && (
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                            {task.description}
                          </p>
                        )}
                      </div>

                      {/* Subtask progress bar */}
                      {ratio && (
                        <div className="space-y-1">
                          <div className="flex justify-between text-[9px] text-muted-foreground font-semibold uppercase tracking-wider">
                            <span>Subtasks Checklist</span>
                            <span>{ratio}</span>
                          </div>
                          <div className="w-full bg-secondary h-1 rounded-full overflow-hidden flex">
                            <div className="bg-primary h-1 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      )}

                      {/* Card Footer controls */}
                      <div className="flex justify-between items-center pt-2 border-t border-border/60">
                        {/* Assignee */}
                        <div className="flex items-center gap-1.5 min-w-0">
                          <div className="h-5 w-5 rounded-full bg-primary/10 text-primary text-[9px] font-bold flex items-center justify-center shrink-0">
                            {task.assigneeId?.name
                              ? task.assigneeId.name.split(' ').map((n) => n[0]).join('')
                              : '??'}
                          </div>
                          <span className="text-[10px] text-muted-foreground truncate">
                            {task.assigneeId?.name || 'Unassigned'}
                          </span>
                        </div>

                        {/* Status shifting selector */}
                        <select
                          value={task.status}
                          onChange={(e) => handleUpdateTaskStatus(task._id, e.target.value)}
                          onClick={(e) => e.stopPropagation()} // block modal trigger
                          className="text-[10px] bg-secondary text-secondary-foreground border-0 rounded px-1.5 py-0.5 font-semibold focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer shrink-0"
                        >
                          <option value="todo">Todo</option>
                          <option value="in_progress">Progress</option>
                          <option value="review">Review</option>
                          <option value="completed">Done</option>
                        </select>
                      </div>
                    </div>
                  );
                })}

                {colTasks.length === 0 && (
                  <div className="text-center py-10 text-[10px] text-muted-foreground/60 tracking-wider">
                    Empty column
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Task Creation Modal */}
      {showAddTaskModal && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-zoom-in max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-border bg-muted/40 flex justify-between items-center shrink-0">
              <span className="font-bold text-foreground">Create Project Task</span>
              <button
                onClick={() => setShowAddTaskModal(false)}
                className="text-muted-foreground hover:text-foreground text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Task Title</label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Integrate Payment gateway"
                  className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Description</label>
                <textarea
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  placeholder="Detailed scopes, guidelines, edgecases..."
                  className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary resize-none h-20 text-foreground"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Assignee</label>
                  <select
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="">-- Unassigned --</option>
                    {project?.employees && project.employees.length > 0 && (
                      <optgroup label="Project Team Members">
                        {project.employees.map((e) => (
                          <option key={e._id} value={e._id}>
                            {e.name} ({e.role})
                          </option>
                        ))}
                      </optgroup>
                    )}
                    <optgroup label="Other Employees">
                      {employees
                        .filter((e) => !project?.employees?.some((pe) => pe._id === e._id))
                        .map((e) => (
                          <option key={e._id} value={e._id}>
                            {e.name} ({e.role})
                          </option>
                        ))}
                    </optgroup>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Due Date</label>
                  <input
                    type="date"
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                  />
                </div>
              </div>

              {/* Subtasks listing inputs */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-muted-foreground">Subtasks Checklist</label>
                  <button
                    type="button"
                    onClick={handleAddTaskInput}
                    className="text-[10px] uppercase font-bold tracking-wider text-primary hover:underline"
                  >
                    + Add Subtask
                  </button>
                </div>

                <div className="space-y-2">
                  {taskSubtasks.map((val, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => handleSubtaskStringChange(idx, e.target.value)}
                        placeholder="Subtask objective..."
                        className="flex-1 text-xs p-2 rounded-lg border border-border bg-transparent focus:outline-none focus:border-primary text-foreground"
                      />
                      {taskSubtasks.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveTaskInput(idx)}
                          className="text-muted-foreground hover:text-rose-500"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-border shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAddTaskModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-muted-foreground border border-border rounded-xl hover:bg-secondary transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingTask}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity"
                >
                  {submittingTask && <Loader2 size={12} className="animate-spin" />}
                  <span>Add Task</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Task Details and checklists Modal */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-zoom-in max-h-[85vh] flex flex-col">
            <div className="px-6 py-4 border-b border-border bg-muted/40 flex justify-between items-center shrink-0">
              <span className="font-bold text-foreground">Task Details</span>
              <button
                onClick={() => setSelectedTask(null)}
                className="text-muted-foreground hover:text-foreground text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              <div>
                <h2 className="font-black text-lg text-foreground leading-tight">{selectedTask.title}</h2>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 mt-3">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Users size={13} className="text-primary shrink-0" />
                    <span className="font-medium">Assignee:</span>
                    <select
                      value={selectedTask.assigneeId?._id || (typeof selectedTask.assigneeId === 'string' ? selectedTask.assigneeId : '')}
                      onChange={async (e) => {
                        const newAssigneeId = e.target.value;
                        try {
                          const res = await fetch(`/api/tasks/${selectedTask._id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ assigneeId: newAssigneeId || null }),
                          });
                          if (!res.ok) throw new Error('Failed to update assignee');
                          await fetchWorkspaceData();
                        } catch (err) {
                          console.error(err);
                        }
                      }}
                      className="bg-secondary/60 text-foreground text-xs font-semibold px-2 py-1 rounded-lg border border-border focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                    >
                      <option value="">-- Unassigned --</option>
                      {project?.employees && project.employees.length > 0 && (
                        <optgroup label="Project Team Members">
                          {project.employees.map((e) => (
                            <option key={e._id} value={e._id}>
                              {e.name} ({e.role})
                            </option>
                          ))}
                        </optgroup>
                      )}
                      <optgroup label="Other Employees">
                        {employees
                          .filter((e) => !project?.employees?.some((pe) => pe._id === e._id))
                          .map((e) => (
                            <option key={e._id} value={e._id}>
                              {e.name} ({e.role})
                            </option>
                          ))}
                      </optgroup>
                    </select>
                  </div>
                  <div className="hidden sm:inline text-muted-foreground/30">•</div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Calendar size={13} className="text-primary shrink-0" />
                    <span className="font-medium">Due Date:</span>
                    <input
                      type="date"
                      value={selectedTask.dueDate ? new Date(selectedTask.dueDate).toISOString().split('T')[0] : ''}
                      onChange={async (e) => {
                        const newDueDate = e.target.value;
                        try {
                          const res = await fetch(`/api/tasks/${selectedTask._id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ dueDate: newDueDate || null }),
                          });
                          if (!res.ok) throw new Error('Failed to update due date');
                          await fetchWorkspaceData();
                        } catch (err) {
                          console.error(err);
                        }
                      }}
                      className="bg-secondary/60 text-foreground text-xs font-semibold px-2 py-1 rounded-lg border border-border focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer w-32"
                    />
                  </div>
                </div>
              </div>

              {selectedTask.description && (
                <div className="bg-secondary/40 border border-border/40 p-3.5 rounded-xl">
                  <h4 className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Description</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed mt-1 whitespace-pre-wrap">
                    {selectedTask.description}
                  </p>
                </div>
              )}

              {/* Checklist details */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-foreground flex items-center gap-1">
                  <ListTodo size={14} className="text-primary" /> Checklist Subtasks
                </h4>

                <div className="space-y-2">
                  {selectedTask.subtasks.map((sub, idx) => (
                    <div
                      key={sub._id || idx}
                      onClick={() => handleToggleSubtask(selectedTask, idx)}
                      className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-secondary cursor-pointer transition-colors text-xs text-foreground"
                    >
                      {sub.completed ? (
                        <CheckSquare2 size={16} className="text-primary shrink-0 animate-scale-in" />
                      ) : (
                        <Square size={16} className="text-muted-foreground shrink-0" />
                      )}
                      <span className={sub.completed ? 'line-through text-muted-foreground' : ''}>
                        {sub.title}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Inline add subtask */}
                <form onSubmit={handleAddSubtaskInline} className="flex gap-2 pt-2">
                  <input
                    type="text"
                    required
                    value={newSubtaskTitle}
                    onChange={(e) => setNewSubtaskTitle(e.target.value)}
                    placeholder="Add item objective..."
                    className="flex-1 text-xs p-2 rounded-xl border border-border bg-transparent focus:outline-none focus:border-primary text-foreground"
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 bg-primary text-primary-foreground font-semibold text-xs rounded-xl hover:opacity-90 transition-opacity"
                  >
                    Add
                  </button>
                </form>
              </div>

              {/* Actions footer */}
              <div className="pt-4 border-t border-border flex justify-between items-center bg-muted/10 p-3 rounded-xl shrink-0">
                <button
                  type="button"
                  onClick={() => handleDeleteTask(selectedTask._id)}
                  className="flex items-center gap-1 px-3 py-2 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 font-semibold text-xs rounded-xl hover:bg-rose-100 transition-colors"
                >
                  <Trash2 size={13} />
                  <span>Delete Task</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTask(null)}
                  className="px-4 py-2 text-xs font-semibold text-muted-foreground border border-border rounded-xl hover:bg-secondary transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
