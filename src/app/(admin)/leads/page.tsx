'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Target,
  Plus,
  Phone,
  Mail,
  Building2,
  Calendar,
  Loader2,
  GripVertical,
  Search,
  LayoutGrid,
  Columns3,
  ClipboardList,
  X,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import Link from 'next/link';
import {
  LEAD_STAGES,
  LeadStatus,
  getLeadStageMeta,
  normalizeLeadStatus,
} from '@/lib/leadStatuses';

interface FollowUp {
  _id?: string;
  date: string;
  note: string;
}

interface Lead {
  _id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: LeadStatus;
  notes: string;
  followups: FollowUp[];
  createdAt: string;
}

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'board' | 'grid'>('board');
  const [gridFilter, setGridFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Drag & drop + optimistic update states
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<LeadStatus | null>(null);
  const [updatingIds, setUpdatingIds] = useState<Record<string, boolean>>({});
  const [bannerError, setBannerError] = useState('');
  const [clientBanner, setClientBanner] = useState<{
    message: string;
    clientId: string;
  } | null>(null);

  // Add modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [initialStatus, setInitialStatus] = useState<LeadStatus>('prospect');
  const [notes, setNotes] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const res = await fetch('/api/leads');
      const data = await res.json();

      if (res.ok && Array.isArray(data)) {
        setLeads(
          data.map((item: any) => ({
            ...item,
            status: normalizeLeadStatus(item.status),
          }))
        );
      } else {
        setBannerError(data.error || 'Failed to load leads');
        setLeads([]);
      }
    } catch (err) {
      console.error('Failed to load leads', err);
      setBannerError('Unable to reach server. Check your connection and retry.');
      setLeads([]);
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = (presetStage: LeadStatus = 'prospect') => {
    setInitialStatus(presetStage);
    setFormError('');
    setShowAddModal(true);
  };

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    setFormError('');

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          company,
          email,
          phone,
          notes,
          status: initialStatus,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to add lead');
      }

      setLeads((prev) => [
        { ...data, status: normalizeLeadStatus(data.status) },
        ...prev,
      ]);
      if (data.clientCreated && data.clientId) {
        setClientBanner({
          message: `Client profile created for ${data.company}.`,
          clientId: data.clientId,
        });
      }
      setName('');
      setCompany('');
      setEmail('');
      setPhone('');
      setNotes('');
      setInitialStatus('prospect');
      setShowAddModal(false);
    } catch (err: any) {
      setFormError(err.message);
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleStageChange = async (leadId: string, targetStatus: LeadStatus) => {
    const existing = leads.find((l) => l._id === leadId);
    if (!existing || existing.status === targetStatus) return;

    const previousStatus = existing.status;
    setBannerError('');

    // Optimistic UI update
    setLeads((prev) =>
      prev.map((item) =>
        item._id === leadId ? { ...item, status: targetStatus } : item
      )
    );
    setUpdatingIds((prev) => ({ ...prev, [leadId]: true }));

    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: targetStatus }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update lead status');
      }

      setLeads((prev) =>
        prev.map((item) =>
          item._id === leadId
            ? { ...data, status: normalizeLeadStatus(data.status) }
            : item
        )
      );
      if (data.clientCreated && data.clientId) {
        setClientBanner({
          message: `Client profile created for ${data.company}.`,
          clientId: data.clientId,
        });
      }
    } catch (err: any) {
      // Roll back on failure
      setLeads((prev) =>
        prev.map((item) =>
          item._id === leadId ? { ...item, status: previousStatus } : item
        )
      );
      setBannerError(
        err.message || 'Could not update lead stage. Changes were reverted.'
      );
    } finally {
      setUpdatingIds((prev) => {
        const next = { ...prev };
        delete next[leadId];
        return next;
      });
    }
  };

  const searchedLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q)
    );
  }, [leads, searchQuery]);

  const gridLeads = useMemo(() => {
    if (gridFilter === 'all') return searchedLeads;
    return searchedLeads.filter((l) => l.status === gridFilter);
  }, [searchedLeads, gridFilter]);

  const metrics = useMemo(() => {
    const total = leads.length;
    const won = leads.filter((l) => l.status === 'sale_win').length;
    const lost = leads.filter((l) => l.status === 'sale_lose').length;
    const active = total - won - lost;
    const winRate = total > 0 ? Math.round((won / total) * 100) : 0;
    return { total, active, won, winRate };
  }, [leads]);

  return (
    <div className="space-y-5">
      {/* Header & Pipeline Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary/10 text-primary shrink-0">
            <Target size={22} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-extrabold text-foreground tracking-tight">
                Leads & Sales Pipeline
              </h1>
              <div className="flex items-center gap-1.5 text-xs font-semibold tabular-nums">
                <span className="px-2.5 py-0.5 rounded-full bg-secondary text-secondary-foreground">
                  {metrics.active} active
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
                  {metrics.won} won ({metrics.winRate}%)
                </span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Drag cards across stages to update deal progress, or open any lead to log follow-ups and proposals.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search input */}
          <div className="relative flex-1 sm:flex-initial sm:w-60">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, company, email..."
              className="w-full pl-8 pr-8 py-2 text-xs rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Board / Grid switcher */}
          <div
            role="group"
            aria-label="View mode"
            className="inline-flex items-center p-1 rounded-xl border border-border bg-card"
          >
            <button
              type="button"
              onClick={() => setViewMode('board')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                viewMode === 'board'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Columns3 size={14} />
              <span>Board</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                viewMode === 'grid'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <LayoutGrid size={14} />
              <span>Grid</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => openAddModal('prospect')}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-semibold text-xs sm:text-sm hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Plus size={16} />
            <span>New Lead</span>
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {bannerError && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-300 text-xs font-medium">
          <div className="flex items-center gap-2">
            <AlertCircle size={15} className="shrink-0" />
            <span>{bannerError}</span>
          </div>
          <button
            type="button"
            onClick={() => setBannerError('')}
            className="text-rose-700 dark:text-rose-300 hover:underline font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Client Created Banner */}
      {clientBanner && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-300 text-xs font-medium">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={15} className="shrink-0" />
            <span>{clientBanner.message}</span>
            <Link
              href={`/clients/${clientBanner.clientId}`}
              className="underline font-bold hover:opacity-80"
            >
              View Client Profile
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setClientBanner(null)}
            className="text-emerald-700 dark:text-emerald-300 hover:underline font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {LEAD_STAGES.map((stage) => (
            <div
              key={stage.key}
              className="w-72 shrink-0 rounded-2xl border border-border bg-card/50 p-3.5 space-y-3 animate-pulse min-h-[520px]"
            >
              <div className="flex items-center justify-between">
                <div className="h-4 w-32 bg-border rounded-md" />
                <div className="h-5 w-6 bg-border rounded-full" />
              </div>
              <div className="h-28 bg-card border border-border rounded-xl" />
              <div className="h-28 bg-card border border-border rounded-xl" />
            </div>
          ))}
        </div>
      ) : viewMode === 'board' ? (
        /* Drag-and-Drop Pipeline Kanban Board */
        <div className="flex gap-3.5 overflow-x-auto pb-4 items-stretch select-none">
          {LEAD_STAGES.map((stage) => {
            const stageLeads = searchedLeads.filter(
              (lead) => lead.status === stage.key
            );
            const isDropTarget = dragOverStage === stage.key;

            return (
              <section
                key={stage.key}
                aria-label={stage.label}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  if (dragOverStage !== stage.key) {
                    setDragOverStage(stage.key);
                  }
                }}
                onDragEnter={(e) => {
                  e.preventDefault();
                  setDragOverStage(stage.key);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                    setDragOverStage((curr) =>
                      curr === stage.key ? null : curr
                    );
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const droppedId =
                    e.dataTransfer.getData('text/plain') || draggedLeadId;
                  setDragOverStage(null);
                  setDraggedLeadId(null);
                  if (droppedId) {
                    handleStageChange(droppedId, stage.key);
                  }
                }}
                className={`w-72 shrink-0 rounded-2xl border flex flex-col min-h-[540px] max-h-[calc(100vh-210px)] transition-colors duration-150 ${
                  isDropTarget
                    ? 'border-primary bg-primary/5 ring-2 ring-primary/30'
                    : 'border-border bg-muted/45 dark:bg-card/35'
                }`}
              >
                {/* Stage Header */}
                <div className="px-3.5 pt-3.5 pb-2.5 border-b border-border/70 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`h-2.5 w-2.5 rounded-full shrink-0 ${stage.dotClass}`}
                    />
                    <h2 className="font-bold text-xs text-foreground truncate">
                      {stage.label}
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground text-[11px] font-bold tabular-nums shrink-0">
                      {stageLeads.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAddModal(stage.key)}
                    title={`Add lead to ${stage.label}`}
                    aria-label={`Add lead to ${stage.label}`}
                    className="p-1 rounded-lg text-muted-foreground hover:text-primary hover:bg-secondary/80 transition-colors cursor-pointer shrink-0"
                  >
                    <Plus size={15} />
                  </button>
                </div>

                {/* Stage Cards */}
                <div className="p-2.5 space-y-2.5 flex-1 overflow-y-auto">
                  {stageLeads.map((lead) => {
                    const isDragging = draggedLeadId === lead._id;
                    const isSaving = Boolean(updatingIds[lead._id]);

                    return (
                      <article
                        key={lead._id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', lead._id);
                          e.dataTransfer.effectAllowed = 'move';
                          setDraggedLeadId(lead._id);
                        }}
                        onDragEnd={() => {
                          setDraggedLeadId(null);
                          setDragOverStage(null);
                        }}
                        className={`bg-card border border-border rounded-xl p-3.5 cursor-grab active:cursor-grabbing transition-all duration-150 hover:border-primary/60 group ${
                          isDragging ? 'opacity-45 scale-[0.98]' : ''
                        }`}
                      >
                        {/* Top row: grip + lead name + saving spinner */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-1.5 min-w-0">
                            <GripVertical
                              size={14}
                              className="text-muted-foreground/60 group-hover:text-muted-foreground mt-0.5 shrink-0"
                            />
                            <div className="min-w-0">
                              <Link
                                href={`/leads/${lead._id}`}
                                draggable={false}
                                className="font-bold text-sm text-foreground hover:text-primary transition-colors block truncate"
                              >
                                {lead.name}
                              </Link>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                                <Building2
                                  size={12}
                                  className="text-primary shrink-0"
                                />
                                <span className="truncate">{lead.company}</span>
                              </div>
                            </div>
                          </div>

                          {isSaving && (
                            <Loader2
                              size={13}
                              className="animate-spin text-primary shrink-0 mt-0.5"
                            />
                          )}
                        </div>

                        {/* Contact rows */}
                        <div className="mt-3 space-y-1 text-[11px] text-muted-foreground">
                          <div className="flex items-center gap-1.5">
                            <Mail size={12} className="text-primary/80 shrink-0" />
                            <span className="truncate">{lead.email}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Phone size={12} className="text-primary/80 shrink-0" />
                            <span className="truncate tabular-nums">{lead.phone}</span>
                          </div>
                        </div>

                        {/* Optional note preview */}
                        {lead.notes && (
                          <p className="mt-2.5 text-[11px] text-muted-foreground line-clamp-2 bg-muted/60 dark:bg-secondary/40 rounded-lg px-2.5 py-1.5">
                            {lead.notes}
                          </p>
                        )}

                        {/* Card footer: date, followups count, quick stage selector */}
                        <div className="mt-3 pt-2.5 border-t border-border/60 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-[10px] text-muted-foreground tabular-nums">
                            <span className="inline-flex items-center gap-1">
                              <Calendar size={11} />
                              {new Date(lead.createdAt).toLocaleDateString()}
                            </span>
                            {lead.followups?.length > 0 && (
                              <span
                                title={`${lead.followups.length} follow-up(s)`}
                                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-secondary text-secondary-foreground font-semibold"
                              >
                                <ClipboardList size={10} />
                                {lead.followups.length}
                              </span>
                            )}
                          </div>

                          <select
                            aria-label={`Move ${lead.name} to stage`}
                            value={lead.status}
                            disabled={isSaving}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) =>
                              handleStageChange(
                                lead._id,
                                e.target.value as LeadStatus
                              )
                            }
                            className="text-[10px] font-semibold bg-secondary/80 hover:bg-secondary text-secondary-foreground rounded-lg px-1.5 py-1 border border-border/60 focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer max-w-[112px] truncate"
                          >
                            {LEAD_STAGES.map((opt) => (
                              <option key={opt.key} value={opt.key}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </article>
                    );
                  })}

                  {stageLeads.length === 0 && (
                    <div
                      className={`rounded-xl border border-dashed p-5 text-center transition-colors ${
                        isDropTarget
                          ? 'border-primary bg-primary/5 text-primary'
                          : 'border-border/70 text-muted-foreground'
                      }`}
                    >
                      <p className="text-xs font-medium">{stage.emptyHint}</p>
                      <button
                        type="button"
                        onClick={() => openAddModal(stage.key)}
                        className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                      >
                        <Plus size={12} />
                        <span>Add to {stage.shortLabel}</span>
                      </button>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        /* Grid View with Stage Filter Tabs */
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5 border-b border-border pb-2">
            <button
              type="button"
              onClick={() => setGridFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                gridFilter === 'all'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
              }`}
            >
              All ({searchedLeads.length})
            </button>
            {LEAD_STAGES.map((stage) => {
              const count = searchedLeads.filter(
                (l) => l.status === stage.key
              ).length;
              return (
                <button
                  key={stage.key}
                  type="button"
                  onClick={() => setGridFilter(stage.key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                    gridFilter === stage.key
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      gridFilter === stage.key ? 'bg-white' : stage.dotClass
                    }`}
                  />
                  <span>{stage.label}</span>
                  <span className="opacity-80">({count})</span>
                </button>
              );
            })}
          </div>

          {gridLeads.length === 0 ? (
            <div className="bg-card border border-border rounded-2xl p-12 text-center">
              <p className="text-sm font-semibold text-foreground">
                No leads in this view
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Adjust your stage filter or add a new lead to start tracking deals.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {gridLeads.map((lead) => {
                const stageMeta = getLeadStageMeta(lead.status);
                const isSaving = Boolean(updatingIds[lead._id]);

                return (
                  <div
                    key={lead._id}
                    className="bg-card border border-border p-5 rounded-2xl transition-colors hover:border-primary/60 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <Link
                          href={`/leads/${lead._id}`}
                          className="font-bold text-foreground hover:text-primary transition-colors text-base truncate"
                        >
                          {lead.name}
                        </Link>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${stageMeta.badgeClass}`}
                        >
                          {stageMeta.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
                        <Building2 size={13} className="text-primary shrink-0" />
                        <span className="truncate">{lead.company}</span>
                      </div>
                    </div>

                    <div className="border-t border-border/60 mt-4 pt-3 space-y-1.5">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Mail size={13} className="text-primary shrink-0" />
                        <span className="truncate">{lead.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Phone size={13} className="text-primary shrink-0" />
                        <span className="tabular-nums">{lead.phone}</span>
                      </div>
                      <div className="pt-2.5 flex justify-between items-center gap-2 text-[11px] text-muted-foreground">
                        <div className="flex items-center gap-1 tabular-nums">
                          <Calendar size={11} />
                          <span>
                            {new Date(lead.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <select
                          aria-label={`Change stage for ${lead.name}`}
                          value={lead.status}
                          disabled={isSaving}
                          onChange={(e) =>
                            handleStageChange(
                              lead._id,
                              e.target.value as LeadStatus
                            )
                          }
                          className="text-xs font-semibold bg-secondary text-secondary-foreground rounded-lg px-2 py-1 border border-border/60 focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                        >
                          {LEAD_STAGES.map((opt) => (
                            <option key={opt.key} value={opt.key}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Add Lead Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border w-full max-w-md rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-border bg-muted/40 flex justify-between items-center shrink-0">
              <span className="font-bold text-foreground">Add New CRM Lead</span>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close modal"
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/70 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <form
              onSubmit={handleAddLead}
              className="p-6 space-y-4 overflow-y-auto flex-1"
            >
              {formError && (
                <div className="p-3 bg-rose-100 text-rose-900 dark:bg-rose-950/40 dark:text-rose-300 rounded-xl text-xs font-semibold">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alice Smith"
                    className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Company Name
                  </label>
                  <input
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Acme Corp"
                    className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Phone
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 019-2834"
                    className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">
                  Pipeline Stage
                </label>
                <select
                  value={initialStatus}
                  onChange={(e) => setInitialStatus(e.target.value as LeadStatus)}
                  className="w-full text-xs p-3 rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                >
                  {LEAD_STAGES.map((stage) => (
                    <option key={stage.key} value={stage.key}>
                      {stage.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">
                  Initial Profile Notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Notes about client requirements or background..."
                  className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary resize-none h-20"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-muted-foreground border border-border rounded-xl hover:bg-secondary transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity cursor-pointer"
                >
                  {formSubmitting && (
                    <Loader2 size={12} className="animate-spin" />
                  )}
                  <span>Save Lead</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
