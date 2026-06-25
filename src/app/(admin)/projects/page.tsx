'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FolderKanban, Plus, Calendar, Handshake, ArrowRight, Loader2, Users } from 'lucide-react';

interface Project {
  _id: string;
  name: string;
  clientId: {
    _id: string;
    companyName: string;
    contactName: string;
  };
  proposalId?: string | {
    _id: string;
    title: string;
  };
  description: string;
  startDate: string;
  endDate: string;
  status: 'planning' | 'active' | 'completed' | 'on_hold';
  employees: {
    _id: string;
    name: string;
    role: string;
  }[];
  createdAt: string;
}

interface Client {
  _id: string;
  companyName: string;
  contactName: string;
}

interface Employee {
  _id: string;
  name: string;
  role: string;
}

interface Proposal {
  _id: string;
  title: string;
  clientId?: {
    _id: string;
    companyName: string;
  } | string;
  signedAt?: string;
  totalAmount: number;
  status: string;
  timeline?: { phase: string; duration: string }[];
  scopeOfWork?: string[];
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [clientId, setClientId] = useState('');
  const [selectedProposalId, setSelectedProposalId] = useState('');
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState<'planning' | 'active' | 'completed' | 'on_hold'>('planning');
  const [submitting, setSubmitting] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [projRes, clientRes, propRes, empRes] = await Promise.all([
        fetch('/api/projects'),
        fetch('/api/clients'),
        fetch('/api/proposals'),
        fetch('/api/employees'),
      ]);
      const projData = await projRes.json();
      const clientData = await clientRes.json();
      const propData = await propRes.json();
      const empData = await empRes.json();

      setProjects(Array.isArray(projData) ? projData : []);
      setClients(Array.isArray(clientData) ? clientData : []);
      setProposals(Array.isArray(propData) ? propData : []);
      setEmployees(Array.isArray(empData) ? empData : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const parseDurationToDays = (durationStr: string): number => {
    const cleaned = durationStr.toLowerCase().trim();
    const weekMatch = cleaned.match(/(\d+)\s*(week|wk|w)/);
    if (weekMatch) {
      return parseInt(weekMatch[1], 10) * 7;
    }
    const monthMatch = cleaned.match(/(\d+)\s*(month|mon|mo|m)/);
    if (monthMatch) {
      return parseInt(monthMatch[1], 10) * 30;
    }
    const dayMatch = cleaned.match(/(\d+)\s*(day|d)/);
    if (dayMatch) {
      return parseInt(dayMatch[1], 10);
    }
    return 0;
  };

  const handleProposalChange = (propId: string) => {
    setSelectedProposalId(propId);
    if (!propId) return;

    const prop = proposals.find((p) => p._id === propId);
    if (!prop) return;

    setName(prop.title);
    
    const cId = typeof prop.clientId === 'object' ? prop.clientId?._id : prop.clientId;
    setClientId(cId || '');

    const sDate = prop.signedAt ? new Date(prop.signedAt) : new Date();
    setStartDate(sDate.toISOString().split('T')[0]);

    const totalDays = prop.timeline?.reduce((sum, phase) => sum + parseDurationToDays(phase.duration), 0) || 0;
    const finalDays = totalDays > 0 ? totalDays : 42; // default 6 weeks
    const eDate = new Date(sDate.getTime() + finalDays * 24 * 60 * 60 * 1000);
    setEndDate(eDate.toISOString().split('T')[0]);

    setDescription(
      `Initialized from proposal: "${prop.title}". Approved budget: ${prop.totalAmount.toLocaleString()} LKR.`
    );
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !clientId || !startDate || !endDate) return;

    setSubmitting(true);
    try {
      if (editingProject) {
        // Edit existing project
        const res = await fetch(`/api/projects/${editingProject._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            clientId,
            description,
            startDate,
            endDate,
            status,
            employees: selectedEmployees,
          }),
        });
        if (!res.ok) throw new Error('Failed to update project');
      } else {
        // Create new project
        const res = await fetch('/api/projects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            clientId,
            proposalId: selectedProposalId || undefined,
            description,
            startDate,
            endDate,
            status,
            employees: selectedEmployees,
          }),
        });
        if (!res.ok) throw new Error('Failed to create project');
      }

      handleCloseModal();
      await fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseModal = () => {
    setName('');
    setClientId('');
    setSelectedProposalId('');
    setSelectedEmployees([]);
    setDescription('');
    setStartDate('');
    setEndDate('');
    setStatus('planning');
    setEditingProject(null);
    setShowAddModal(false);
  };

  const handleEditClick = (proj: Project) => {
    setEditingProject(proj);
    setName(proj.name);
    setClientId(proj.clientId?._id || '');
    setSelectedProposalId(
      typeof proj.proposalId === 'object' ? proj.proposalId?._id : (proj.proposalId || '')
    );
    setSelectedEmployees(proj.employees?.map((emp) => emp._id) || []);
    setStartDate(new Date(proj.startDate).toISOString().split('T')[0]);
    setEndDate(new Date(proj.endDate).toISOString().split('T')[0]);
    setStatus(proj.status);
    setDescription(proj.description || '');
    setShowAddModal(true);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <FolderKanban size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Projects Panel</h1>
            <p className="text-xs text-muted-foreground">Monitor corporate projects, timeline metrics, and client deliverables.</p>
          </div>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md shadow-primary/20 hover:opacity-90 transition-opacity"
        >
          <Plus size={16} />
          <span>New Project</span>
        </button>
      </div>

      {/* Grid Projects */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="animate-spin text-primary" size={28} />
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-16 text-center text-muted-foreground">
          No projects registered yet. Click &quot;New Project&quot; to begin.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((proj) => (
            <div
              key={proj._id}
              className="bg-card border border-border rounded-2xl p-6 shadow-xs relative overflow-hidden group hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start gap-2">
                  <span className="font-extrabold text-foreground truncate max-w-[200px] text-lg">
                    {proj.name}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                      proj.status === 'planning'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                        : proj.status === 'active'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
                        : proj.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'
                        : 'bg-stone-100 text-stone-600 dark:bg-stone-850 dark:text-stone-300'
                    }`}
                  >
                    {proj.status}
                  </span>
                </div>
                
                {proj.description && (
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
                    {proj.description}
                  </p>
                )}

                <div className="mt-4 pt-4 border-t border-border/60 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Handshake size={13} className="text-primary shrink-0" />
                    <span className="truncate">{proj.clientId?.companyName || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar size={13} className="text-primary shrink-0" />
                    <span>
                      {new Date(proj.startDate).toLocaleDateString()} – {new Date(proj.endDate).toLocaleDateString()}
                    </span>
                  </div>
                  {proj.employees && proj.employees.length > 0 && (
                    <div className="flex items-start gap-2 text-xs text-muted-foreground pt-1">
                      <Users size={13} className="text-primary shrink-0 mt-0.5" />
                      <div className="flex flex-wrap gap-1 max-h-16 overflow-y-auto">
                        {proj.employees.map((emp) => (
                          <span key={emp._id} className="px-1.5 py-0.5 rounded bg-secondary text-[10px] font-bold text-secondary-foreground">
                            {emp.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-border/60 flex gap-2">
                <Link
                  href={`/projects/${proj._id}`}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground font-semibold text-xs transition-all duration-200"
                >
                  <span>Workspace</span>
                  <ArrowRight size={12} />
                </Link>
                <button
                  onClick={() => handleEditClick(proj)}
                  className="px-3 py-2 rounded-xl border border-border text-muted-foreground hover:bg-secondary hover:text-foreground font-semibold text-xs transition-colors"
                >
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Project Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-zoom-in max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-border bg-muted/40 flex justify-between items-center shrink-0">
              <span className="font-bold text-foreground">
                {editingProject ? 'Modify Project' : 'Launch New Project'}
              </span>
              <button
                onClick={handleCloseModal}
                className="text-muted-foreground hover:text-foreground text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="p-6 space-y-4 overflow-y-auto flex-1">
              {!editingProject && (
                <div className="space-y-1.5 bg-primary/5 p-3 rounded-xl border border-primary/20">
                  <label className="text-[11px] font-bold text-primary uppercase tracking-wider">Initialize from Proposal (Optional)</label>
                  <select
                    value={selectedProposalId}
                    onChange={(e) => handleProposalChange(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="">-- Choose Approved Proposal --</option>
                    {proposals
                      .filter((p) => p.status === 'completed')
                      .map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.title}
                        </option>
                      ))}
                  </select>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Project Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. ERP System Phase II"
                  className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Select Client Account</label>
                <select
                  required
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="">-- Select Client --</option>
                  {clients.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.companyName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Timeline Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full text-xs p-3 rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="planning">Planning</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="on_hold">On Hold</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Start Date</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">End Date</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                  />
                </div>
              </div>

              {/* Employee Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Assign Project Team (Employees)</label>
                <div className="border border-border rounded-xl p-3 max-h-40 overflow-y-auto space-y-2 bg-muted/10">
                  {employees.length === 0 ? (
                    <span className="text-xs text-muted-foreground italic">No employees found. Register employees to assign them.</span>
                  ) : (
                    employees.map((emp) => {
                      const isChecked = selectedEmployees.includes(emp._id);
                      return (
                        <label key={emp._id} className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer hover:bg-secondary/45 p-1.5 rounded-lg transition-colors">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {
                              if (isChecked) {
                                setSelectedEmployees(selectedEmployees.filter((id) => id !== emp._id));
                              } else {
                                setSelectedEmployees([...selectedEmployees, emp._id]);
                              }
                            }}
                            className="rounded border-border text-primary focus:ring-primary h-3.5 w-3.5"
                          />
                          <div className="flex flex-col">
                            <span>{emp.name}</span>
                            <span className="text-[10px] text-muted-foreground">{emp.role}</span>
                          </div>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Brief Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Notes about milestones, objectives, integrations..."
                  className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary resize-none h-20 text-foreground"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-xs font-semibold text-muted-foreground border border-border rounded-xl hover:bg-secondary transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity"
                >
                  {submitting && <Loader2 size={12} className="animate-spin" />}
                  <span>Save Project</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
