'use client';

import React, { useEffect, useState } from 'react';
import { Target, Plus, Phone, Mail, Building2, Calendar, ClipboardList, Send, Loader2 } from 'lucide-react';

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
  status: 'new' | 'contacted' | 'proposal_sent' | 'converted' | 'lost';
  notes: string;
  followups: FollowUp[];
  createdAt: string;
}

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  
  // Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Followup state
  const [followupNote, setFollowupNote] = useState('');
  const [submittingFollowup, setSubmittingFollowup] = useState(false);

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const res = await fetch('/api/leads');
      const data = await res.json();
      
      if (res.ok && Array.isArray(data)) {
        setLeads(data);
        if (data.length > 0 && !selectedLead) {
          setSelectedLead(data[0]);
        } else if (selectedLead) {
          // Refresh selected lead data
          const updated = data.find((l: Lead) => l._id === selectedLead._id);
          if (updated) setSelectedLead(updated);
        }
      } else {
        setErrorMsg(data.error || 'Failed to load leads');
        setLeads([]);
      }
    } catch (err) {
      console.error('Failed to load leads', err);
      setErrorMsg('Failed to connect to server');
      setLeads([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, company, email, phone, notes }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to add lead');
      }

      setName('');
      setCompany('');
      setEmail('');
      setPhone('');
      setNotes('');
      setShowAddModal(false);
      await fetchLeads();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleLogFollowup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead || !followupNote.trim()) return;

    setSubmittingFollowup(true);
    try {
      const res = await fetch(`/api/leads/${selectedLead._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ followupNote }),
      });

      const updatedLead = await res.json();
      if (!res.ok) {
        throw new Error(updatedLead.error || 'Failed to log followup');
      }

      setFollowupNote('');
      await fetchLeads();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingFollowup(false);
    }
  };

  const filteredLeads = leads.filter((lead) => {
    if (filter === 'all') return true;
    return lead.status === filter;
  });

  const statuses = [
    { key: 'all', label: 'All' },
    { key: 'new', label: 'New' },
    { key: 'contacted', label: 'Contacted' },
    { key: 'proposal_sent', label: 'Proposal Sent' },
    { key: 'converted', label: 'Converted' },
    { key: 'lost', label: 'Lost' },
  ];

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <Target size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Leads & CRM</h1>
            <p className="text-xs text-muted-foreground">Manage incoming clients, track followups, and initiate proposals.</p>
          </div>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md shadow-primary/20 hover:opacity-90 transition-opacity"
        >
          <Plus size={16} />
          <span>New CRM Lead</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-1">
        {statuses.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-4 py-2 rounded-t-xl text-xs font-semibold uppercase tracking-wider transition-all -mb-px ${
              filter === tab.key
                ? 'border-b-2 border-primary text-primary font-bold bg-secondary/50'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main CRM Grid split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Leads Directory (Left Column) */}
        <div className="lg:col-span-2 space-y-4">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="animate-spin text-primary" size={28} />
            </div>
          ) : filteredLeads.length === 0 ? (
            <div className="bg-card border border-border rounded-2xl p-12 text-center text-muted-foreground">
              No leads match this filter status.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredLeads.map((lead) => (
                <div
                  key={lead._id}
                  onClick={() => setSelectedLead(lead)}
                  className={`bg-card border p-5 rounded-2xl cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between ${
                    selectedLead?._id === lead._id
                      ? 'border-primary shadow-sm shadow-primary/10 ring-2 ring-primary/20'
                      : 'border-border'
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <span className="font-bold text-foreground hover:text-primary transition-colors text-base">
                        {lead.name}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                          lead.status === 'new'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                            : lead.status === 'contacted'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
                            : lead.status === 'proposal_sent'
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'
                            : lead.status === 'converted'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400'
                        }`}
                      >
                        {lead.status}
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
                      <span>{lead.phone}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Lead Timeline & Details Panel (Right Column) */}
        <div className="bg-card border border-border rounded-2xl p-6 h-fit space-y-6">
          {selectedLead ? (
            <>
              <div>
                <h2 className="font-extrabold text-lg text-foreground truncate">{selectedLead.name}</h2>
                <p className="text-xs text-muted-foreground mt-0.5">{selectedLead.company}</p>
                {selectedLead.notes && (
                  <div className="mt-3 bg-secondary/40 border border-border/60 p-3 rounded-xl text-xs text-muted-foreground leading-relaxed italic">
                    &quot;{selectedLead.notes}&quot;
                  </div>
                )}
              </div>

              {/* Followups timeline */}
              <div className="space-y-4">
                <div className="flex items-center gap-1.5 border-b border-border pb-2">
                  <ClipboardList size={16} className="text-primary" />
                  <h3 className="font-bold text-sm text-foreground">Follow-up Log Timeline</h3>
                </div>

                <div className="max-h-60 overflow-y-auto pr-1 space-y-4">
                  {selectedLead.followups.length === 0 ? (
                    <p className="text-xs text-muted-foreground py-4 text-center">
                      No follow-ups recorded yet. Log your first conversation below!
                    </p>
                  ) : (
                    <div className="relative border-l-2 border-border pl-4 space-y-5 ml-2">
                      {selectedLead.followups.map((followup, idx) => (
                        <div key={followup._id || idx} className="relative">
                          {/* Circle marker */}
                          <div className="absolute -left-[23px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary border-2 border-card" />
                          <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <Calendar size={10} />
                            {new Date(followup.date).toLocaleString()}
                          </div>
                          <p className="text-xs text-foreground mt-1 leading-relaxed bg-muted/30 p-2.5 rounded-lg border border-border/40">
                            {followup.note}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Log new followup form */}
              <form onSubmit={handleLogFollowup} className="border-t border-border pt-4 space-y-3">
                <textarea
                  value={followupNote}
                  onChange={(e) => setFollowupNote(e.target.value)}
                  placeholder="Type details of your call/email followup..."
                  className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary resize-none h-20"
                  required
                />
                <button
                  type="submit"
                  disabled={submittingFollowup || !followupNote.trim()}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-primary text-primary-foreground font-semibold text-xs disabled:opacity-50 transition-opacity hover:opacity-90"
                >
                  {submittingFollowup ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : (
                    <Send size={12} />
                  )}
                  <span>Log Followup</span>
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-20 text-muted-foreground text-xs">
              Select a lead to view timeline log and record follow-ups.
            </div>
          )}
        </div>
      </div>

      {/* Add Lead Slide-Over/Modal Overlay */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-zoom-in max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-border bg-muted/40 flex justify-between items-center shrink-0">
              <span className="font-bold text-foreground">Add New CRM Lead</span>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-muted-foreground hover:text-foreground text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddLead} className="p-6 space-y-4 overflow-y-auto flex-1">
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
                  className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Company Name</label>
                <input
                  type="text"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Acme Corp"
                  className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Email</label>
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
                  <label className="text-xs font-semibold text-muted-foreground">Phone</label>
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
                <label className="text-xs font-semibold text-muted-foreground">Initial Profile Notes</label>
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
                  className="px-4 py-2 text-xs font-semibold text-muted-foreground border border-border rounded-xl hover:bg-secondary transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity"
                >
                  {formSubmitting && <Loader2 size={12} className="animate-spin" />}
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
