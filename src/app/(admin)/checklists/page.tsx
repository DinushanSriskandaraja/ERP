'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ListChecks,
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Building2,
  Calendar,
  ExternalLink,
  Search,
  X,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import Link from 'next/link';
import type { DefaultChecklistItem } from '@/lib/defaultServices';

interface ProposalChecklist {
  _id: string;
  title: string;
  status: 'in_progress' | 'completed';
  items: DefaultChecklistItem[];
  proposalId?: {
    _id: string;
    title: string;
    token: string;
    signedAt?: string;
    totalAmount?: number;
    currency?: string;
  };
  clientId?: {
    _id: string;
    companyName: string;
    contactName: string;
  };
  createdAt: string;
}

export default function ProjectChecklistsPage() {
  const [checklists, setChecklists] = useState<ProposalChecklist[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'in_progress' | 'completed'>('all');
  const [newTaskInputs, setNewTaskInputs] = useState<Record<string, string>>({});
  const [savingIds, setSavingIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetchChecklists();
  }, []);

  const fetchChecklists = async () => {
    try {
      const res = await fetch('/api/checklists');
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setChecklists(data);
      }
    } catch (err) {
      console.error('Failed to fetch checklists', err);
    } finally {
      setLoading(false);
    }
  };

  const persistChecklistItems = async (
    checklistId: string,
    nextItems: DefaultChecklistItem[]
  ) => {
    const allCompleted =
      nextItems.length > 0 && nextItems.every((item) => Boolean(item.completed));
    const nextStatus: 'in_progress' | 'completed' = allCompleted
      ? 'completed'
      : 'in_progress';

    setChecklists((prev) =>
      prev.map((c) =>
        c._id === checklistId ? { ...c, items: nextItems, status: nextStatus } : c
      )
    );
    setSavingIds((prev) => ({ ...prev, [checklistId]: true }));

    try {
      const res = await fetch(`/api/checklists/${checklistId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: nextItems }),
      });
      if (res.ok) {
        const updated = await res.json();
        setChecklists((prev) =>
          prev.map((c) => (c._id === checklistId ? updated : c))
        );
      }
    } catch (err) {
      console.error('Failed to update checklist', err);
    } finally {
      setSavingIds((prev) => {
        const next = { ...prev };
        delete next[checklistId];
        return next;
      });
    }
  };

  const handleToggleItem = (checklist: ProposalChecklist, itemId: string) => {
    const nextItems = checklist.items.map((item) =>
      item.id === itemId
        ? {
            ...item,
            completed: !item.completed,
            completedAt: !item.completed ? new Date().toISOString() : undefined,
          }
        : item
    );
    persistChecklistItems(checklist._id, nextItems);
  };

  const handleAddItem = (e: React.FormEvent, checklist: ProposalChecklist) => {
    e.preventDefault();
    const text = (newTaskInputs[checklist._id] || '').trim();
    if (!text) return;

    const nextItems: DefaultChecklistItem[] = [
      ...checklist.items,
      {
        id: `custom-${Date.now()}`,
        title: text,
        category: 'Custom',
        completed: false,
      },
    ];
    setNewTaskInputs((prev) => ({ ...prev, [checklist._id]: '' }));
    persistChecklistItems(checklist._id, nextItems);
  };

  const handleRemoveItem = (checklist: ProposalChecklist, itemId: string) => {
    const nextItems = checklist.items.filter((item) => item.id !== itemId);
    persistChecklistItems(checklist._id, nextItems);
  };

  const filteredChecklists = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return checklists.filter((c) => {
      const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
      const matchesSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        (c.clientId?.companyName || '').toLowerCase().includes(q) ||
        (c.clientId?.contactName || '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [checklists, searchQuery, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary/10 text-primary shrink-0">
            <ListChecks size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground tracking-tight">
              Signed Proposal Checklists
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Default delivery checklists automatically created for each signed proposal.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:flex-initial sm:w-64">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search proposal or client..."
              className="w-full pl-8 pr-8 py-2 text-xs rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-border pb-2">
        {[
          { key: 'all', label: `All (${checklists.length})` },
          {
            key: 'in_progress',
            label: `In Progress (${checklists.filter((c) => c.status === 'in_progress').length})`,
          },
          {
            key: 'completed',
            label: `Completed (${checklists.filter((c) => c.status === 'completed').length})`,
          },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatusFilter(tab.key as any)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              statusFilter === tab.key
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Checklists List */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-72 rounded-2xl border border-border bg-card animate-pulse"
            />
          ))}
        </div>
      ) : filteredChecklists.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-14 text-center">
          <p className="text-sm font-semibold text-foreground">
            No signed proposal checklists yet
          </p>
          <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
            As soon as a client signs a proposal via the share link, its default project checklist will appear here automatically.
          </p>
          <Link
            href="/proposals"
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90"
          >
            Go to Proposals
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredChecklists.map((checklist) => {
            const totalCount = checklist.items.length;
            const doneCount = checklist.items.filter((i) => i.completed).length;
            const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
            const isSaving = Boolean(savingIds[checklist._id]);

            return (
              <section
                key={checklist._id}
                className="bg-card border border-border rounded-2xl p-5 flex flex-col justify-between space-y-4"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h2 className="font-bold text-base text-foreground truncate">
                          {checklist.title}
                        </h2>
                        {isSaving && (
                          <Loader2
                            size={13}
                            className="animate-spin text-primary shrink-0"
                          />
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mt-1">
                        {checklist.clientId && (
                          <Link
                            href={`/clients/${checklist.clientId._id}`}
                            className="inline-flex items-center gap-1 hover:text-primary transition-colors"
                          >
                            <Building2 size={12} className="text-primary" />
                            <span>{checklist.clientId.companyName}</span>
                          </Link>
                        )}
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Calendar size={12} />
                          Signed:{' '}
                          {new Date(
                            checklist.proposalId?.signedAt || checklist.createdAt
                          ).toLocaleDateString()}
                        </span>
                        {checklist.proposalId?.token && (
                          <Link
                            href={`/proposals/share/${checklist.proposalId.token}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 text-primary hover:underline"
                          >
                            <span>Contract</span>
                            <ExternalLink size={11} />
                          </Link>
                        )}
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${
                        checklist.status === 'completed'
                          ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-300'
                      }`}
                    >
                      {checklist.status === 'completed' && (
                        <CheckCircle2 size={11} />
                      )}
                      {checklist.status === 'completed'
                        ? 'Completed'
                        : 'In Progress'}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4 space-y-1.5">
                    <div className="flex justify-between items-center text-[11px] font-semibold text-muted-foreground tabular-nums">
                      <span>Completion Progress</span>
                      <span>
                        {doneCount} / {totalCount} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-secondary overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${
                          pct === 100 ? 'bg-emerald-500' : 'bg-primary'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Checklist Items */}
                  <div className="mt-4 space-y-1.5 max-h-72 overflow-y-auto pr-1">
                    {checklist.items.map((item) => (
                      <div
                        key={item.id}
                        className={`flex items-start justify-between gap-2 p-2.5 rounded-xl border transition-colors ${
                          item.completed
                            ? 'bg-muted/40 border-border/50'
                            : 'bg-background/50 border-border/80 hover:border-primary/40'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleToggleItem(checklist, item.id)}
                          className="flex items-start gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                        >
                          {item.completed ? (
                            <CheckSquare
                              size={16}
                              className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                            />
                          ) : (
                            <Square
                              size={16}
                              className="text-muted-foreground shrink-0 mt-0.5"
                            />
                          )}
                          <div className="min-w-0">
                            <span
                              className={`text-xs font-medium block leading-snug ${
                                item.completed
                                  ? 'line-through text-muted-foreground'
                                  : 'text-foreground'
                              }`}
                            >
                              {item.title}
                            </span>
                            {item.category && (
                              <span className="inline-block text-[10px] font-semibold text-muted-foreground mt-0.5">
                                {item.category}
                              </span>
                            )}
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRemoveItem(checklist, item.id)}
                          title="Remove checklist item"
                          className="p-1 text-muted-foreground/60 hover:text-rose-500 shrink-0 cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Add Item */}
                <form
                  onSubmit={(e) => handleAddItem(e, checklist)}
                  className="flex gap-2 pt-3 border-t border-border/60"
                >
                  <input
                    type="text"
                    value={newTaskInputs[checklist._id] || ''}
                    onChange={(e) =>
                      setNewTaskInputs((prev) => ({
                        ...prev,
                        [checklist._id]: e.target.value,
                      }))
                    }
                    placeholder="Add another checklist step..."
                    className="flex-1 text-xs px-3 py-2 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-secondary text-secondary-foreground text-xs font-semibold hover:bg-secondary/80 cursor-pointer"
                  >
                    <Plus size={13} />
                    <span>Add</span>
                  </button>
                </form>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
