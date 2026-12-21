'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Package,
  Plus,
  Pencil,
  Trash2,
  Copy,
  CheckCircle2,
  ListChecks,
  Loader2,
  X,
  Search,
  Layers,
  Clock,
  Receipt,
  AlertCircle,
} from 'lucide-react';
import type { DefaultChecklistItem } from '@/lib/defaultServices';

interface ProjectService {
  _id: string;
  slug?: string;
  name: string;
  category: string;
  title: string;
  details: string;
  currency: 'USD' | 'LKR' | 'GBP' | 'AUD';
  techStack: string[];
  scopeOfWork: string[];
  timeline: { phase: string; duration: string }[];
  items: { description: string; quantity: number; price: number }[];
  paymentTerms: { milestone: string; percentage: number }[];
  defaultChecklist: DefaultChecklistItem[];
  isActive: boolean;
  createdAt: string;
}

const TECH_OPTIONS = [
  'Next.js',
  'React',
  'React Native',
  'TypeScript',
  'Tailwind CSS',
  'Framer Motion',
  'Node.js',
  'Express',
  'Supabase',
  'PostgreSQL',
  'Stripe',
  'HTML',
  'CSS',
  'JavaScript',
];

const CATEGORY_OPTIONS = [
  'Web Development',
  'E-commerce',
  'Mobile App',
  'Custom Software',
  'UI/UX & Branding',
  'Maintenance & Retainer',
];

const CHECKLIST_CATEGORIES = [
  'Kickoff',
  'Setup',
  'Design',
  'Development',
  'QA & Launch',
  'Handover',
  'General',
];

export default function ProjectsAndServicesPage() {
  const [services, setServices] = useState<ProjectService[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [bannerError, setBannerError] = useState('');

  // Modal & Editor State
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editorTab, setEditorTab] = useState<
    'overview' | 'scope' | 'pricing' | 'checklist'
  >('overview');
  const [saving, setSaving] = useState(false);

  // Form fields
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Web Development');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [currency, setCurrency] = useState<'USD' | 'LKR' | 'GBP' | 'AUD'>('LKR');
  const [isActive, setIsActive] = useState(true);
  const [techStack, setTechStack] = useState<string[]>([]);
  const [customTech, setCustomTech] = useState('');
  const [scopeOfWork, setScopeOfWork] = useState<string[]>(['']);
  const [timeline, setTimeline] = useState<{ phase: string; duration: string }[]>([
    { phase: 'UI/UX Design', duration: '1 week' },
    { phase: 'Development', duration: '2 weeks' },
  ]);
  const [items, setItems] = useState<
    { description: string; quantity: number; price: number }[]
  >([{ description: '', quantity: 1, price: 0 }]);
  const [paymentTerms, setPaymentTerms] = useState<
    { milestone: string; percentage: number }[]
  >([
    { milestone: 'Initial Deposit', percentage: 50 },
    { milestone: 'Final Payment', percentage: 50 },
  ]);
  const [defaultChecklist, setDefaultChecklist] = useState<
    DefaultChecklistItem[]
  >([
    {
      id: 'chk-1',
      title: 'Collect signed contract & initial deposit',
      category: 'Kickoff',
      completed: false,
    },
  ]);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const res = await fetch('/api/services');
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setServices(data);
      } else {
        setBannerError(data.error || 'Failed to load services');
      }
    } catch {
      setBannerError('Unable to reach server.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setEditorTab('overview');
    setName('');
    setCategory('Web Development');
    setTitle('');
    setDetails('');
    setCurrency('LKR');
    setIsActive(true);
    setTechStack(['Next.js', 'Tailwind CSS', 'Supabase']);
    setCustomTech('');
    setScopeOfWork(['']);
    setTimeline([
      { phase: 'UI/UX Design', duration: '1 week' },
      { phase: 'Core Development', duration: '2 weeks' },
      { phase: 'QA & Deployment', duration: '1 week' },
    ]);
    setItems([{ description: '', quantity: 1, price: 60000 }]);
    setPaymentTerms([
      { milestone: 'Initial Deposit', percentage: 50 },
      { milestone: 'Final Payment', percentage: 50 },
    ]);
    setDefaultChecklist([
      {
        id: `chk-${Date.now()}`,
        title: 'Collect signed contract & verify deposit',
        category: 'Kickoff',
        completed: false,
      },
    ]);
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (svc: ProjectService, asDuplicate = false) => {
    setEditingId(asDuplicate ? null : svc._id);
    setEditorTab('overview');
    setName(asDuplicate ? `${svc.name} (Copy)` : svc.name);
    setCategory(svc.category || 'Web Development');
    setTitle(svc.title);
    setDetails(svc.details || '');
    setCurrency(svc.currency || 'LKR');
    setIsActive(svc.isActive !== false);
    setTechStack(svc.techStack || []);
    setCustomTech('');
    setScopeOfWork(svc.scopeOfWork?.length ? svc.scopeOfWork : ['']);
    setTimeline(
      svc.timeline?.length ? svc.timeline : [{ phase: '', duration: '' }]
    );
    setItems(
      svc.items?.length ? svc.items : [{ description: '', quantity: 1, price: 0 }]
    );
    setPaymentTerms(
      svc.paymentTerms?.length
        ? svc.paymentTerms
        : [{ milestone: 'Initial Deposit', percentage: 100 }]
    );
    setDefaultChecklist(
      svc.defaultChecklist?.length
        ? svc.defaultChecklist
        : [
            {
              id: `chk-${Date.now()}`,
              title: 'Collect signed contract & verify deposit',
              category: 'Kickoff',
              completed: false,
            },
          ]
    );
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !title.trim()) return;
    setSaving(true);
    setBannerError('');

    const payload = {
      name: name.trim(),
      category,
      title: title.trim(),
      details,
      currency,
      isActive,
      techStack,
      scopeOfWork: scopeOfWork.filter((s) => s.trim() !== ''),
      timeline: timeline.filter((t) => t.phase.trim() !== ''),
      items: items.filter((i) => i.description.trim() !== ''),
      paymentTerms: paymentTerms.filter((p) => p.milestone.trim() !== ''),
      defaultChecklist: defaultChecklist
        .filter((c) => c.title.trim() !== '')
        .map((c, idx) => ({
          id: c.id || `chk-${Date.now()}-${idx}`,
          title: c.title.trim(),
          category: c.category || 'General',
          completed: false,
        })),
    };

    try {
      const res = await fetch(
        editingId ? `/api/services/${editingId}` : '/api/services',
        {
          method: editingId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save service');

      setShowModal(false);
      await fetchServices();
    } catch (err: any) {
      setBannerError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (svc: ProjectService) => {
    try {
      const res = await fetch(`/api/services/${svc._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !svc.isActive }),
      });
      if (res.ok) {
        setServices((prev) =>
          prev.map((item) =>
            item._id === svc._id ? { ...item, isActive: !svc.isActive } : item
          )
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (svc: ProjectService) => {
    if (!confirm(`Delete "${svc.name}" from Projects & Services?`)) return;
    try {
      const res = await fetch(`/api/services/${svc._id}`, { method: 'DELETE' });
      if (res.ok) {
        setServices((prev) => prev.filter((item) => item._id !== svc._id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleTech = (tech: string) => {
    setTechStack((prev) =>
      prev.includes(tech) ? prev.filter((t) => t !== tech) : [...prev, tech]
    );
  };

  const addCustomTech = () => {
    const t = customTech.trim();
    if (t && !techStack.includes(t)) {
      setTechStack([...techStack, t]);
      setCustomTech('');
    }
  };

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((svc) => {
      const matchesCat =
        categoryFilter === 'all' || svc.category === categoryFilter;
      const matchesSearch =
        !q ||
        svc.name.toLowerCase().includes(q) ||
        svc.title.toLowerCase().includes(q) ||
        svc.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [services, searchQuery, categoryFilter]);

  const formatPrice = (svc: ProjectService) => {
    const total = (svc.items || []).reduce(
      (sum, i) => sum + Number(i.quantity || 1) * Number(i.price || 0),
      0
    );
    if (svc.currency === 'LKR') {
      return `Rs. ${total.toLocaleString('en-US')} LKR`;
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: svc.currency || 'USD',
    }).format(total);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary/10 text-primary shrink-0">
            <Package size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground tracking-tight">
              Projects & Services
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Customize reusable proposal packages, pricing, tech stacks, and default project checklists.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:flex-initial sm:w-60">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services..."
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

          <button
            type="button"
            onClick={openCreateModal}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-semibold text-xs sm:text-sm hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Plus size={16} />
            <span>New Service Package</span>
          </button>
        </div>
      </div>

      {bannerError && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-300 text-xs font-medium">
          <div className="flex items-center gap-2">
            <AlertCircle size={15} />
            <span>{bannerError}</span>
          </div>
          <button
            type="button"
            onClick={() => setBannerError('')}
            className="underline font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Category Filters */}
      <div className="flex flex-wrap gap-1.5 border-b border-border pb-2">
        <button
          type="button"
          onClick={() => setCategoryFilter('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
            categoryFilter === 'all'
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
          }`}
        >
          All Packages ({services.length})
        </button>
        {Array.from(new Set(services.map((s) => s.category))).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              categoryFilter === cat
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Services Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-64 rounded-2xl border border-border bg-card animate-pulse"
            />
          ))}
        </div>
      ) : filteredServices.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-12 text-center">
          <p className="text-sm font-semibold text-foreground">
            No service packages match this filter
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Create a custom service package or clear your search filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredServices.map((svc) => (
            <article
              key={svc._id}
              className={`bg-card border rounded-2xl p-5 flex flex-col justify-between transition-colors ${
                svc.isActive
                  ? 'border-border hover:border-primary/60'
                  : 'border-border/60 opacity-70'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-secondary text-secondary-foreground text-[10px] font-bold">
                      {svc.category}
                    </span>
                    <h2 className="font-bold text-base text-foreground mt-2 leading-snug">
                      {svc.name}
                    </h2>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                      {svc.title}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleActive(svc)}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 cursor-pointer ${
                      svc.isActive
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : 'bg-muted text-muted-foreground'
                    }`}
                    title="Toggle visibility in Proposal template picker"
                  >
                    {svc.isActive ? 'Active' : 'Hidden'}
                  </button>
                </div>

                {svc.details && (
                  <p className="text-xs text-muted-foreground mt-3 line-clamp-2 leading-relaxed">
                    {svc.details}
                  </p>
                )}

                {/* Tech tags */}
                {svc.techStack?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {svc.techStack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[10px] font-semibold"
                      >
                        {tech}
                      </span>
                    ))}
                    {svc.techStack.length > 4 && (
                      <span className="px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground text-[10px] font-semibold">
                        +{svc.techStack.length - 4}
                      </span>
                    )}
                  </div>
                )}

                {/* Counts */}
                <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-border/60 text-[11px] text-muted-foreground tabular-nums">
                  <div className="flex items-center gap-1">
                    <Layers size={12} className="text-primary shrink-0" />
                    <span>{svc.scopeOfWork?.length || 0} scope</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={12} className="text-primary shrink-0" />
                    <span>{svc.timeline?.length || 0} phases</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <ListChecks size={12} className="text-primary shrink-0" />
                    <span>{svc.defaultChecklist?.length || 0} tasks</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-extrabold text-sm text-foreground tabular-nums">
                  <Receipt size={14} className="text-primary" />
                  <span>{formatPrice(svc)}</span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(svc, false)}
                    title="Customize service"
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-secondary/70 transition-colors cursor-pointer"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(svc, true)}
                    title="Duplicate service"
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-secondary/70 transition-colors cursor-pointer"
                  >
                    <Copy size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(svc)}
                    title="Delete service"
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Customize / Create Service Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border w-full max-w-3xl rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-border bg-muted/40 flex items-center justify-between shrink-0">
              <div>
                <h2 className="font-extrabold text-foreground text-base">
                  {editingId ? 'Customize Project & Service' : 'New Project & Service Package'}
                </h2>
                <p className="text-[11px] text-muted-foreground">
                  Changes here automatically power the Proposal template picker and signed project checklists.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <X size={16} />
              </button>
            </div>

            {/* Editor Sub-tabs */}
            <div className="flex gap-1 px-6 pt-3 border-b border-border bg-muted/20 overflow-x-auto shrink-0">
              {[
                { id: 'overview', label: 'Overview & Tech' },
                { id: 'scope', label: 'Scope & Timeline' },
                { id: 'pricing', label: 'Pricing & Milestones' },
                {
                  id: 'checklist',
                  label: `Default Checklist (${defaultChecklist.length})`,
                },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setEditorTab(t.id as any)}
                  className={`px-3.5 py-2 text-xs font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                    editorTab === t.id
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <form
              onSubmit={handleSave}
              className="flex-1 overflow-y-auto p-6 space-y-5"
            >
              {editorTab === 'overview' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground">
                        Package Name (shown in picker)
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Dynamic CMS Website"
                        className="w-full text-xs p-2.5 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground">
                        Category
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full text-xs p-2.5 rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        {CATEGORY_OPTIONS.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2 space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground">
                        Default Proposal Title
                      </label>
                      <input
                        type="text"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Dynamic CMS Website Development"
                        className="w-full text-xs p-2.5 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground">
                        Default Currency
                      </label>
                      <select
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value as any)}
                        className="w-full text-xs p-2.5 rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        <option value="LKR">LKR</option>
                        <option value="USD">USD</option>
                        <option value="GBP">GBP</option>
                        <option value="AUD">AUD</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground">
                      Default Proposal Description / Pitch
                    </label>
                    <textarea
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary resize-none h-24"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground">
                      Technology Stack
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {TECH_OPTIONS.map((tech) => {
                        const active = techStack.includes(tech);
                        return (
                          <button
                            key={tech}
                            type="button"
                            onClick={() => toggleTech(tech)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                              active
                                ? 'bg-primary text-primary-foreground border-primary'
                                : 'bg-card text-muted-foreground border-border hover:text-foreground'
                            }`}
                          >
                            {tech}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        value={customTech}
                        onChange={(e) => setCustomTech(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addCustomTech();
                          }
                        }}
                        placeholder="Add custom tech (e.g. AWS, Redis)..."
                        className="flex-1 text-xs px-3 py-2 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                      <button
                        type="button"
                        onClick={addCustomTech}
                        className="px-3 py-2 rounded-xl bg-secondary text-secondary-foreground text-xs font-semibold"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="accent-primary"
                    />
                    <span>Show this package in the Proposal Template picker</span>
                  </label>
                </div>
              )}

              {editorTab === 'scope' && (
                <div className="space-y-6">
                  <div className="space-y-2.5">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-bold text-foreground">
                        Scope of Work & Deliverables
                      </label>
                      <button
                        type="button"
                        onClick={() => setScopeOfWork([...scopeOfWork, ''])}
                        className="text-xs font-bold text-primary hover:underline"
                      >
                        + Add Deliverable
                      </button>
                    </div>
                    {scopeOfWork.map((s, idx) => (
                      <div key={idx} className="flex gap-2 items-center">
                        <input
                          type="text"
                          value={s}
                          onChange={(e) => {
                            const next = [...scopeOfWork];
                            next[idx] = e.target.value;
                            setScopeOfWork(next);
                          }}
                          placeholder="Deliverable item..."
                          className="flex-1 text-xs p-2.5 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                        {scopeOfWork.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setScopeOfWork(
                                scopeOfWork.filter((_, i) => i !== idx)
                              )
                            }
                            className="p-2 text-muted-foreground hover:text-rose-500"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-bold text-foreground">
                        Default Timeline Phases
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setTimeline([...timeline, { phase: '', duration: '' }])
                        }
                        className="text-xs font-bold text-primary hover:underline"
                      >
                        + Add Phase
                      </button>
                    </div>
                    {timeline.map((t, idx) => (
                      <div key={idx} className="flex gap-2 items-center">
                        <input
                          type="text"
                          value={t.phase}
                          onChange={(e) => {
                            const next = [...timeline];
                            next[idx] = { ...next[idx], phase: e.target.value };
                            setTimeline(next);
                          }}
                          placeholder="Phase name..."
                          className="flex-1 text-xs p-2.5 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                        <input
                          type="text"
                          value={t.duration}
                          onChange={(e) => {
                            const next = [...timeline];
                            next[idx] = {
                              ...next[idx],
                              duration: e.target.value,
                            };
                            setTimeline(next);
                          }}
                          placeholder="e.g. 2 weeks"
                          className="w-32 text-xs p-2.5 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                        {timeline.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setTimeline(timeline.filter((_, i) => i !== idx))
                            }
                            className="p-2 text-muted-foreground hover:text-rose-500"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {editorTab === 'pricing' && (
                <div className="space-y-6">
                  <div className="space-y-2.5">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-bold text-foreground">
                        Default Pricing Line Items
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setItems([
                            ...items,
                            { description: '', quantity: 1, price: 0 },
                          ])
                        }
                        className="text-xs font-bold text-primary hover:underline"
                      >
                        + Add Line Item
                      </button>
                    </div>
                    {items.map((item, idx) => (
                      <div key={idx} className="flex gap-2 items-center">
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => {
                            const next = [...items];
                            next[idx] = {
                              ...next[idx],
                              description: e.target.value,
                            };
                            setItems(next);
                          }}
                          placeholder="Service description..."
                          className="flex-1 text-xs p-2.5 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                        <input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) => {
                            const next = [...items];
                            next[idx] = {
                              ...next[idx],
                              quantity: parseInt(e.target.value, 10) || 1,
                            };
                            setItems(next);
                          }}
                          className="w-16 text-xs p-2.5 rounded-xl border border-border bg-transparent text-center"
                        />
                        <input
                          type="number"
                          min={0}
                          value={item.price}
                          onChange={(e) => {
                            const next = [...items];
                            next[idx] = {
                              ...next[idx],
                              price: parseFloat(e.target.value) || 0,
                            };
                            setItems(next);
                          }}
                          className="w-28 text-xs p-2.5 rounded-xl border border-border bg-transparent text-right"
                        />
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setItems(items.filter((_, i) => i !== idx))
                            }
                            className="p-2 text-muted-foreground hover:text-rose-500"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-bold text-foreground">
                        Payment Milestone Terms (%)
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setPaymentTerms([
                            ...paymentTerms,
                            { milestone: '', percentage: 0 },
                          ])
                        }
                        className="text-xs font-bold text-primary hover:underline"
                      >
                        + Add Milestone
                      </button>
                    </div>
                    {paymentTerms.map((term, idx) => (
                      <div key={idx} className="flex gap-2 items-center">
                        <input
                          type="text"
                          value={term.milestone}
                          onChange={(e) => {
                            const next = [...paymentTerms];
                            next[idx] = {
                              ...next[idx],
                              milestone: e.target.value,
                            };
                            setPaymentTerms(next);
                          }}
                          placeholder="Milestone name..."
                          className="flex-1 text-xs p-2.5 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={term.percentage}
                          onChange={(e) => {
                            const next = [...paymentTerms];
                            next[idx] = {
                              ...next[idx],
                              percentage: parseFloat(e.target.value) || 0,
                            };
                            setPaymentTerms(next);
                          }}
                          className="w-24 text-xs p-2.5 rounded-xl border border-border bg-transparent text-center"
                        />
                        {paymentTerms.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setPaymentTerms(
                                paymentTerms.filter((_, i) => i !== idx)
                              )
                            }
                            className="p-2 text-muted-foreground hover:text-rose-500"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {editorTab === 'checklist' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-foreground">
                        Default Project Checklist
                      </h3>
                      <p className="text-[11px] text-muted-foreground">
                        Automatically generated in the Project Checklists section whenever a proposal using this service is signed.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDefaultChecklist([
                          ...defaultChecklist,
                          {
                            id: `chk-${Date.now()}`,
                            title: '',
                            category: 'Development',
                            completed: false,
                          },
                        ])
                      }
                      className="text-xs font-bold text-primary hover:underline shrink-0"
                    >
                      + Add Checklist Step
                    </button>
                  </div>

                  <div className="space-y-2">
                    {defaultChecklist.map((item, idx) => (
                      <div key={item.id || idx} className="flex gap-2 items-center">
                        <select
                          value={item.category}
                          onChange={(e) => {
                            const next = [...defaultChecklist];
                            next[idx] = {
                              ...next[idx],
                              category: e.target.value,
                            };
                            setDefaultChecklist(next);
                          }}
                          className="w-32 text-xs p-2.5 rounded-xl border border-border bg-card text-foreground"
                        >
                          {CHECKLIST_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => {
                            const next = [...defaultChecklist];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setDefaultChecklist(next);
                          }}
                          placeholder="Checklist task title..."
                          className="flex-1 text-xs p-2.5 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                        {defaultChecklist.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setDefaultChecklist(
                                defaultChecklist.filter((_, i) => i !== idx)
                              )
                            }
                            className="p-2 text-muted-foreground hover:text-rose-500"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-muted-foreground border border-border rounded-xl hover:bg-secondary cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-primary text-primary-foreground rounded-xl hover:opacity-90 cursor-pointer"
                >
                  {saving ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={13} />
                  )}
                  <span>{editingId ? 'Save Changes' : 'Create Service'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
