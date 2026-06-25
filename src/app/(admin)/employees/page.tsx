'use client';

import React, { useEffect, useState } from 'react';
import { UserCheck, Plus, Mail, ShieldAlert, Loader2, Award } from 'lucide-react';

interface Employee {
  _id: string;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'inactive';
  permissions?: string[];
  createdAt: string;
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>(['dashboard', 'leads', 'clients', 'proposals', 'invoices', 'accounts', 'employees', 'projects']);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const handleToggleAccess = async (id: string, currentStatus: 'active' | 'inactive') => {
    setTogglingId(id);
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    try {
      const res = await fetch(`/api/employees/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to update access status');
      }

      await fetchEmployees();
    } catch (err: any) {
      alert(err.message || 'Failed to update access status');
    } finally {
      setTogglingId(null);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await fetch('/api/employees');
      const data = await res.json();
      setEmployees(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !role) return;

    setSubmitting(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, role, permissions: selectedPermissions }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to register employee');
      }

      // Reset
      setName('');
      setEmail('');
      setRole('');
      setSelectedPermissions(['dashboard', 'leads', 'clients', 'proposals', 'invoices', 'accounts', 'employees', 'projects']);
      setShowAddModal(false);
      await fetchEmployees();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <UserCheck size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Staff Registry</h1>
            <p className="text-xs text-muted-foreground">Manage employee information, roles, and status within projects.</p>
          </div>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md shadow-primary/20 hover:opacity-90 transition-opacity"
        >
          <Plus size={16} />
          <span>Add Employee</span>
        </button>
      </div>

      {/* Grid List */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="animate-spin text-primary" size={28} />
        </div>
      ) : employees.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-16 text-center text-muted-foreground">
          No employees registered yet. Click &quot;Add Employee&quot; to begin.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {employees.map((emp) => (
            <div
              key={emp._id}
              className="bg-card border border-border rounded-2xl p-6 shadow-xs relative overflow-hidden group hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                    {emp.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-extrabold text-foreground">{emp.name}</span>
                    <span className="text-xs text-muted-foreground flex items-center gap-0.5 mt-0.5">
                      <Award size={12} className="text-primary" /> {emp.role}
                    </span>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                    emp.status === 'active'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'
                      : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400'
                  }`}
                >
                  {emp.status}
                </span>
              </div>

              <div className="border-t border-border/60 mt-4 pt-3 space-y-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Mail size={13} className="text-primary shrink-0" />
                  <span className="truncate">{emp.email}</span>
                </div>
                
                {/* Privileges display badges */}
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block">Access Permissions</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {emp.permissions && emp.permissions.length > 0 ? (
                      emp.permissions.map((perm) => (
                        <span
                          key={perm}
                          className="px-1.5 py-0.5 rounded-md bg-primary/10 text-primary text-[9px] font-bold capitalize"
                        >
                          {perm}
                        </span>
                      ))
                    ) : (
                      <span className="text-[10px] text-amber-500 italic">No access permissions</span>
                    )}
                  </div>
                </div>
                
                {/* Remove Access / Restore Access toggle button */}
                <div className="border-t border-border/40 pt-2.5 mt-2.5 flex justify-end">
                  <button
                    onClick={() => handleToggleAccess(emp._id, emp.status)}
                    disabled={togglingId === emp._id}
                    className={`flex items-center justify-center px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50 ${
                      emp.status === 'active'
                        ? 'bg-rose-50 text-rose-600 border border-rose-200/50 hover:bg-rose-100 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-950/50'
                        : 'bg-emerald-50 text-emerald-600 border border-emerald-200/50 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-950/50'
                    }`}
                  >
                    {togglingId === emp._id ? (
                      <Loader2 size={10} className="animate-spin text-primary animate-pulse" />
                    ) : emp.status === 'active' ? (
                      'Remove Access'
                    ) : (
                      'Restore Access'
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Employee Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-zoom-in max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-border bg-muted/40 flex justify-between items-center shrink-0">
              <span className="font-bold text-foreground">Register Employee</span>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-muted-foreground hover:text-foreground text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddEmployee} className="p-6 space-y-4 overflow-y-auto flex-1">
              {errorMsg && (
                <div className="p-3 bg-rose-100 text-rose-800 dark:bg-rose-950/30 dark:text-rose-400 rounded-xl text-xs font-semibold">
                  {errorMsg}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alice Smith"
                  className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Corporate Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@tribetek.com"
                  className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Department Role</label>
                <input
                  type="text"
                  required
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Senior Software Engineer"
                  className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                />
              </div>

              {/* Privileges/Permissions checklist */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-muted-foreground block uppercase tracking-wider">System Access Privileges</label>
                <div className="grid grid-cols-2 gap-2 bg-muted/20 border border-border/40 p-3.5 rounded-2xl">
                  {[
                    { key: 'dashboard', label: 'Dashboard' },
                    { key: 'leads', label: 'Leads (CRM)' },
                    { key: 'clients', label: 'Clients (CRM)' },
                    { key: 'proposals', label: 'Proposals Manager' },
                    { key: 'invoices', label: 'Invoices & Billing' },
                    { key: 'accounts', label: 'Accounts Ledger' },
                    { key: 'employees', label: 'Staff Registry' },
                    { key: 'projects', label: 'Projects & Kanban' },
                  ].map((item) => (
                    <label key={item.key} className="flex items-center gap-2 text-xs text-foreground cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={selectedPermissions.includes(item.key)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedPermissions([...selectedPermissions, item.key]);
                          } else {
                            setSelectedPermissions(selectedPermissions.filter(p => p !== item.key));
                          }
                        }}
                        className="rounded border-border bg-transparent text-primary focus:ring-primary h-3.5 w-3.5 accent-primary cursor-pointer"
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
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
                  <span>Add Employee</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
