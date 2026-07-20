'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, Building2, Mail, Phone, MapPin, Calendar, 
  FileText, Briefcase, Receipt, Loader2, Clock, CheckCircle2,
  Edit, Plus, Trash2, Link as LinkIcon
} from 'lucide-react';
import Link from 'next/link';

export default function ClientProfilePage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'timeline' | 'proposals' | 'projects' | 'invoices'>('timeline');

  // Quick Add Link state
  const [showAddLink, setShowAddLink] = useState(false);
  const [newLinkName, setNewLinkName] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [addingLink, setAddingLink] = useState(false);

  // Edit state
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    companyName: '',
    contactName: '',
    email: '',
    phone: '',
    address: '',
    links: [] as { name: string, url: string }[]
  });
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchData = async () => {
    if (!id) return;
    try {
      const res = await fetch(`/api/clients/${id}/docs`);
      const json = await res.json();
      if (res.ok) {
        setData(json);
        setEditData({
          companyName: json.client.companyName || '',
          contactName: json.client.contactName || '',
          email: json.client.email || '',
          phone: json.client.phone || '',
          address: json.client.address || '',
          links: json.client.links || []
        });
      } else {
        console.error(json.error);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleQuickAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !newLinkName || !newLinkUrl) return;
    
    setAddingLink(true);
    try {
      const currentLinks = data?.client?.links || [];
      const res = await fetch(`/api/clients/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ links: [...currentLinks, { name: newLinkName, url: newLinkUrl }] }),
      });

      if (res.ok) {
        setNewLinkName('');
        setNewLinkUrl('');
        setShowAddLink(false);
        await fetchData();
      } else {
        const errData = await res.json();
        alert(errData.error || 'Failed to add link');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAddingLink(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/clients/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editData),
      });

      if (res.ok) {
        setIsEditing(false);
        await fetchData();
      } else {
        const errData = await res.json();
        alert(errData.error || 'Failed to update client');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingEdit(false);
    }
  };

  const addLink = () => {
    if (editData.links.length < 5) {
      setEditData({ ...editData, links: [...editData.links, { name: '', url: '' }] });
    }
  };

  const updateLink = (index: number, field: 'name' | 'url', value: string) => {
    const newLinks = [...editData.links];
    newLinks[index][field] = value;
    setEditData({ ...editData, links: newLinks });
  };

  const removeLink = (index: number) => {
    const newLinks = [...editData.links];
    newLinks.splice(index, 1);
    setEditData({ ...editData, links: newLinks });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  if (!data || !data.client) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold">Client not found</h2>
        <button onClick={() => router.back()} className="text-primary hover:underline mt-4">
          Go Back
        </button>
      </div>
    );
  }

  const { client, proposals, projects, invoices, logs } = data;

  const tabs = [
    { id: 'timeline', label: 'Activity Timeline', icon: Clock },
    { id: 'proposals', label: `Proposals (${proposals.length})`, icon: FileText },
    { id: 'projects', label: `Projects (${projects.length})`, icon: Briefcase },
    { id: 'invoices', label: `Invoices (${invoices.length})`, icon: Receipt },
  ];

  return (
    <div className="space-y-6 animate-fade-in max-w-6xl mx-auto pb-10">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => router.push('/clients')}
            className="p-2 rounded-xl hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Client Profile</h1>
            <p className="text-xs text-muted-foreground">Detailed overview and history for {client.companyName}.</p>
          </div>
        </div>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-2 px-4 py-2 bg-secondary text-foreground rounded-xl hover:bg-secondary/80 font-semibold text-sm transition-colors"
          >
            <Edit size={16} /> Edit Profile
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Client Details */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-card border border-border rounded-3xl p-6 shadow-xs relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -z-10" />
            
            {isEditing ? (
              <form onSubmit={handleSaveEdit} className="space-y-4 relative z-10">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Company Name</label>
                  <input type="text" value={editData.companyName} onChange={(e) => setEditData({...editData, companyName: e.target.value})} className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary" required />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Contact Name</label>
                  <input type="text" value={editData.contactName} onChange={(e) => setEditData({...editData, contactName: e.target.value})} className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary" required />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Email</label>
                  <input type="email" value={editData.email} onChange={(e) => setEditData({...editData, email: e.target.value})} className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary" required />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Phone</label>
                  <input type="text" value={editData.phone} onChange={(e) => setEditData({...editData, phone: e.target.value})} className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary" required />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Address</label>
                  <input type="text" value={editData.address} onChange={(e) => setEditData({...editData, address: e.target.value})} className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
                </div>

                <div className="pt-2 border-t border-border/50">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-muted-foreground">Links (Max 5)</label>
                    {editData.links.length < 5 && (
                      <button type="button" onClick={addLink} className="text-xs text-primary flex items-center gap-1 hover:underline">
                        <Plus size={12} /> Add Link
                      </button>
                    )}
                  </div>
                  {editData.links.map((link, idx) => (
                    <div key={idx} className="flex items-center gap-2 mb-2">
                      <input type="text" placeholder="Name" value={link.name} onChange={(e) => updateLink(idx, 'name', e.target.value)} className="w-1/3 bg-secondary/50 border border-border rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary" required />
                      <input type="url" placeholder="URL (https://...)" value={link.url} onChange={(e) => updateLink(idx, 'url', e.target.value)} className="flex-1 bg-secondary/50 border border-border rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary" required />
                      <button type="button" onClick={() => removeLink(idx)} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 pt-4">
                  <button type="button" onClick={() => setIsEditing(false)} className="flex-1 py-2 rounded-xl border border-border bg-card hover:bg-secondary/50 font-semibold text-sm transition-colors">
                    Cancel
                  </button>
                  <button type="submit" disabled={savingEdit} className="flex-1 py-2 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 font-semibold text-sm transition-colors flex justify-center items-center">
                    {savingEdit ? <Loader2 size={16} className="animate-spin" /> : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex flex-col items-center text-center pb-6 border-b border-border/60">
                  <div className="h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-4xl mb-4 shadow-inner ring-1 ring-primary/20">
                    {client.companyName.charAt(0)}
                  </div>
                  <h2 className="font-extrabold text-xl text-foreground">{client.companyName}</h2>
                  <p className="text-sm text-muted-foreground font-medium mt-1">{client.contactName}</p>
                  <div className="mt-3 px-3 py-1 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400 rounded-full text-[10px] font-bold uppercase tracking-wider">
                    Active Partner
                  </div>
                </div>

                <div className="py-6 space-y-4">
                  <div className="flex items-center gap-3 text-sm text-foreground">
                    <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                      <Mail size={14} className="text-primary" />
                    </div>
                    <span className="truncate font-medium">{client.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-foreground">
                    <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                      <Phone size={14} className="text-primary" />
                    </div>
                    <span className="font-medium">{client.phone}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-foreground">
                    <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                      <MapPin size={14} className="text-primary" />
                    </div>
                    <span className="font-medium truncate">{client.address || 'No address logged'}</span>
                  </div>
                </div>

                <div className="pb-4 space-y-2">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-xs font-semibold text-muted-foreground">Links</div>
                    {(!client.links || client.links.length < 5) && !showAddLink && (
                      <button onClick={() => setShowAddLink(true)} className="text-xs text-primary flex items-center gap-1 hover:underline">
                        <Plus size={12} /> Add
                      </button>
                    )}
                  </div>
                  
                  {showAddLink && (
                    <form onSubmit={handleQuickAddLink} className="flex flex-col gap-2 p-3 rounded-lg border border-border bg-secondary/20 mb-3">
                      <input type="text" placeholder="Link Name (e.g. LinkedIn)" value={newLinkName} onChange={(e) => setNewLinkName(e.target.value)} className="w-full bg-background border border-border rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary" required />
                      <input type="url" placeholder="URL (https://...)" value={newLinkUrl} onChange={(e) => setNewLinkUrl(e.target.value)} className="w-full bg-background border border-border rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary" required />
                      <div className="flex items-center gap-2 mt-1">
                        <button type="submit" disabled={addingLink} className="flex-1 py-1.5 bg-primary text-primary-foreground rounded-md text-xs font-semibold hover:bg-primary/90 transition-colors flex justify-center items-center">
                          {addingLink ? <Loader2 size={12} className="animate-spin" /> : 'Save'}
                        </button>
                        <button type="button" onClick={() => setShowAddLink(false)} className="flex-1 py-1.5 bg-secondary text-foreground rounded-md text-xs font-semibold hover:bg-secondary/80 transition-colors">
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  {client.links && client.links.length > 0 ? (
                    client.links.map((link: any, idx: number) => (
                      <a key={idx} href={link.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-2 rounded-lg border border-border hover:border-primary/50 hover:bg-secondary/30 transition-colors text-sm font-medium text-foreground">
                        <LinkIcon size={14} className="text-primary" />
                        <span className="truncate">{link.name}</span>
                      </a>
                    ))
                  ) : (
                    !showAddLink && <div className="text-xs text-muted-foreground italic">No links added yet.</div>
                  )}
                </div>

                <div className="pt-4 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Calendar size={14} />
                    <span>Client since {new Date(client.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Column: Tabs and Content */}
        <div className="lg:col-span-2">
          <div className="bg-card border border-border rounded-3xl shadow-xs overflow-hidden flex flex-col h-full min-h-[600px]">
            {/* Tabs */}
            <div className="flex border-b border-border bg-muted/20 overflow-x-auto hide-scrollbar">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-6 py-4 text-sm font-semibold whitespace-nowrap transition-all border-b-2 ${
                    activeTab === tab.id
                      ? 'border-primary text-primary bg-card'
                      : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                  }`}
                >
                  <tab.icon size={16} />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="p-6 flex-1 overflow-y-auto">
              {activeTab === 'timeline' && (
                <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                  {logs.map((log: any, idx: number) => (
                    <div key={log._id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-card bg-secondary text-primary shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm z-10">
                        {log.type === 'proposal' ? <FileText size={14} /> :
                         log.type === 'proposal_accepted' ? <CheckCircle2 size={14} className="text-emerald-500" /> :
                         log.type === 'invoice' ? <Receipt size={14} /> :
                         log.type === 'project' ? <Briefcase size={14} /> :
                         <Clock size={14} />}
                      </div>
                      
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl border border-border bg-card shadow-xs">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-bold text-sm text-foreground">{log.title}</h4>
                          <span className="text-[10px] font-semibold text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
                            {new Date(log.date).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">{log.description}</p>
                      </div>
                    </div>
                  ))}
                  {logs.length === 0 && (
                    <div className="text-center text-muted-foreground py-10 text-sm">
                      No activity recorded yet.
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'proposals' && (
                <div className="space-y-4">
                  {proposals.map((p: any) => (
                    <Link href={`/proposals`} key={p._id} className="block">
                      <div className="border border-border rounded-2xl p-4 hover:border-primary/50 hover:shadow-md transition-all group flex items-center justify-between bg-secondary/20">
                        <div>
                          <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">{p.title}</h3>
                          <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1"><Calendar size={12}/> {new Date(p.createdAt).toLocaleDateString()}</span>
                            <span>•</span>
                            <span className="font-medium text-foreground">{p.currency} {p.totalAmount?.toLocaleString()}</span>
                          </div>
                        </div>
                        <span className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${
                          p.status === 'accepted' || p.status === 'signed' ? 'bg-emerald-100 text-emerald-700' : 
                          p.status === 'draft' ? 'bg-secondary text-secondary-foreground' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {p.status}
                        </span>
                      </div>
                    </Link>
                  ))}
                  {proposals.length === 0 && <div className="text-center text-muted-foreground py-10">No proposals found.</div>}
                </div>
              )}

              {activeTab === 'projects' && (
                <div className="space-y-4">
                  {projects.map((p: any) => (
                    <Link href={`/projects`} key={p._id} className="block">
                      <div className="border border-border rounded-2xl p-4 hover:border-primary/50 hover:shadow-md transition-all group flex items-center justify-between bg-secondary/20">
                        <div>
                          <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">{p.name}</h3>
                          <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1"><Calendar size={12}/> {new Date(p.startDate).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-700">
                          {p.status}
                        </span>
                      </div>
                    </Link>
                  ))}
                  {projects.length === 0 && <div className="text-center text-muted-foreground py-10">No projects found.</div>}
                </div>
              )}

              {activeTab === 'invoices' && (
                <div className="space-y-4">
                  {invoices.map((i: any) => (
                    <Link href={`/invoices`} key={i._id} className="block">
                      <div className="border border-border rounded-2xl p-4 hover:border-primary/50 hover:shadow-md transition-all group flex items-center justify-between bg-secondary/20">
                        <div>
                          <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">{i.invoiceNumber}</h3>
                          <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1"><Calendar size={12}/> {new Date(i.issueDate).toLocaleDateString()}</span>
                            <span>•</span>
                            <span className="font-medium text-foreground">{i.currency} {i.totalAmount?.toLocaleString()}</span>
                          </div>
                        </div>
                        <span className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${
                          i.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {i.status}
                        </span>
                      </div>
                    </Link>
                  ))}
                  {invoices.length === 0 && <div className="text-center text-muted-foreground py-10">No invoices found.</div>}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
