'use client';

import React, { useEffect, useState } from 'react';
import {
  FileText,
  Plus,
  Trash2,
  Copy,
  Check,
  Send,
  ExternalLink,
  Eye,
  Loader2,
  Pencil,
} from 'lucide-react';

interface ProposalItem {
  description: string;
  quantity: number;
  price: number;
}

interface Proposal {
  _id: string;
  leadId?: {
    _id: string;
    name: string;
    company: string;
  };
  clientId?: {
    _id: string;
    companyName: string;
    contactName: string;
  };
  title: string;
  details: string;
  items: ProposalItem[];
  totalAmount: number;
  status: 'saved' | 'shared' | 'completed' | 'declined';
  token: string;
  signatureName?: string;
  signedAt?: string;
  createdAt: string;
  currency?: 'USD' | 'LKR' | 'GBP' | 'AUD';
  version?: string;
  techStack?: string[];
  scopeOfWork?: string[];
  timeline?: { phase: string; duration: string }[];
  paymentTerms?: { milestone: string; percentage: number; amount: number }[];
}

interface Lead {
  _id: string;
  name: string;
  company: string;
  status: string;
}

export default function ProposalsPage() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [clients, setClients] = useState<{ _id: string; companyName: string; contactName: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProposalId, setEditingProposalId] = useState<string | null>(null);

  // Stepper state
  const [formStep, setFormStep] = useState(1);

  // Form states
  const [leadId, setLeadId] = useState('');
  const [clientId, setClientId] = useState('');
  const [selectedTarget, setSelectedTarget] = useState('');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [items, setItems] = useState<ProposalItem[]>([{ description: 'Website Design & Development', quantity: 1, price: 60000 }]);
  const [submitting, setSubmitting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sendingEmailId, setSendingEmailId] = useState<string | null>(null);
  const [emailSuccessId, setEmailSuccessId] = useState<string | null>(null);

  const handleSendEmail = async (proposal: Proposal) => {
    setSendingEmailId(proposal._id);
    try {
      const res = await fetch('/api/proposals/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ proposalId: proposal._id }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to send email');
      }

      setEmailSuccessId(proposal._id);
      setTimeout(() => setEmailSuccessId(null), 2500);

      await fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to send email');
    } finally {
      setSendingEmailId(null);
    }
  };

  // Structured fields matching PDF templates
  const [proposalCurrency, setProposalCurrency] = useState<'USD' | 'LKR' | 'GBP' | 'AUD'>('LKR');
  const [customTech, setCustomTech] = useState('');
  const [techStack, setTechStack] = useState<string[]>(['Next.js', 'Tailwind CSS', 'Framer Motion']);
  const [scopeOfWork, setScopeOfWork] = useState<string[]>([
    'Establish engaging online presence with responsive designs',
    'Develop professional website matching brand guidelines',
    'Implement Call Scheduling system for booking online consultations',
    'Apply Search Engine Optimization (SEO) best practices',
    'Integrate Google Analytics to track user engagement metrics'
  ]);
  const [timeline, setTimeline] = useState<{ phase: string; duration: string }[]>([
    { phase: 'Designing & Development', duration: '1 week' },
    { phase: 'SEO Content Writing', duration: '1 week' },
    { phase: 'Original Content Integration', duration: '1 week' },
    { phase: 'Quality assurance & Deployment', duration: '1 week' },
    { phase: 'Buffer Time', duration: '2 weeks' }
  ]);
  const [paymentTerms, setPaymentTerms] = useState<{ milestone: string; percentage: number }[]>([
    { milestone: 'Initial Deposit', percentage: 50 },
    { milestone: 'Final Payment', percentage: 50 }
  ]);

  const loadTemplate = (type: string) => {
    if (type === 'redact_media') {
      setTitle('Web Application Solution for Redact Media');
      setDetails('Designing and developing a professional website that will establish a strong digital presence, enhance customer interaction, and effectively promote services for Redact Media (PVT) LTD.');
      setTechStack(['Next.js', 'Tailwind CSS', 'Framer Motion']);
      setScopeOfWork([
        'Establish an engaging online presence with pages like Home, About, and Services',
        'Implement a Call Scheduling system to allow customers to easily book consultations or appointments online',
        'Ensure a user-friendly and responsive design across all devices',
        'Highlight expertise and services in a visually appealing and easy-to-navigate format',
        'Apply Search Engine Optimization (SEO) best practices to improve organic visibility',
        'Integrate Google Analytics to track and analyze website performance'
      ]);
      setTimeline([
        { phase: 'Designing & Development', duration: '1 week' },
        { phase: 'SEO Content Writing', duration: '1 week' },
        { phase: 'Original Content Integration', duration: '1 week' },
        { phase: 'Quality assurance & Deployment', duration: '1 week' },
        { phase: 'Buffer & Real-time testing', duration: '2 weeks' }
      ]);
      setItems([
        { description: 'Website Design & Development', quantity: 1, price: 60000 }
      ]);
      setPaymentTerms([
        { milestone: 'Initial Deposit', percentage: 50 },
        { milestone: 'Final Payment', percentage: 50 }
      ]);
      setProposalCurrency('LKR');
    } else if (type === 'basic_static') {
      setTitle('Basic Static Website Development');
      setDetails('Design and development of a professional static informational website to establish your business online presence.');
      setTechStack(['HTML', 'CSS', 'JavaScript', 'Tailwind CSS']);
      setScopeOfWork([
        'Design and develop responsive multi-page static layout (Home, About, Services, Contact)',
        'Apply basic Search Engine Optimization (SEO) best practices',
        'Implement contact form submission integration',
        'Ensure fully mobile responsive design across all screen sizes'
      ]);
      setTimeline([
        { phase: 'Designing & Prototyping', duration: '1 week' },
        { phase: 'HTML/CSS/JS Coding Development', duration: '2 weeks' },
        { phase: 'Deployment & Domain Setup', duration: '1 week' },
        { phase: 'Buffer & Real-time testing', duration: '2 weeks' }
      ]);
      setItems([
        { description: 'Basic Static Website Design & Development', quantity: 1, price: 60000 }
      ]);
      setPaymentTerms([
        { milestone: 'Initial Deposit', percentage: 50 },
        { milestone: 'Final Payment', percentage: 50 }
      ]);
      setProposalCurrency('LKR');
    } else if (type === 'dynamic_website') {
      setTitle('Dynamic CMS Website Development');
      setDetails('Design and development of a dynamic content-managed website with interactive features and content manager panel.');
      setTechStack(['Next.js', 'Tailwind CSS', 'MongoDB', 'Node.js']);
      setScopeOfWork([
        'Develop custom Content Management System (CMS) admin panel',
        'Implement dynamic pages and blogs listing database',
        'Integrate advanced contact and consultation forms',
        'Implement SEO best practices and Google Analytics integration'
      ]);
      setTimeline([
        { phase: 'UI/UX Designing & Prototyping', duration: '1 week' },
        { phase: 'Database Setup & Core Coding Development', duration: '2 weeks' },
        { phase: 'Deployment & CMS Handover', duration: '1 week' },
        { phase: 'Buffer & Real-time testing', duration: '2 weeks' }
      ]);
      setItems([
        { description: 'Dynamic CMS Website Design & Development', quantity: 1, price: 80000 }
      ]);
      setPaymentTerms([
        { milestone: 'Initial Deposit', percentage: 40 },
        { milestone: 'Development Milestone completion', percentage: 30 },
        { milestone: 'Final Handover & Release', percentage: 30 }
      ]);
      setProposalCurrency('LKR');
    } else if (type === 'ecommerce_no_pay') {
      setTitle('E-commerce Store Catalog Development');
      setDetails('Development of a digital storefront/catalog allowing clients to browse products, add to cart, and send orders via email/WhatsApp without online payment integration.');
      setTechStack(['Next.js', 'Tailwind CSS', 'MongoDB', 'Node.js']);
      setScopeOfWork([
        'Create catalog page with product search, filter, and detail pages',
        'Build responsive shopping cart and check-out catalog checkout form',
        'Integrate email/WhatsApp notification on order checkouts',
        'Implement administrator dashboard to manage product inventory'
      ]);
      setTimeline([
        { phase: 'UI/UX Prototyping & Database configuration', duration: '1 week' },
        { phase: 'Core Coding Development (Catalog & Cart)', duration: '2 weeks' },
        { phase: 'Deployment & Admin Panel Handover', duration: '1 week' },
        { phase: 'Buffer & Real-time testing', duration: '2 weeks' }
      ]);
      setItems([
        { description: 'E-commerce Catalog Storefront Development (No payment gateway)', quantity: 1, price: 90000 }
      ]);
      setPaymentTerms([
        { milestone: 'Initial Deposit', percentage: 50 },
        { milestone: 'Final Release', percentage: 50 }
      ]);
      setProposalCurrency('LKR');
    } else if (type === 'ecommerce_pay') {
      setTitle('E-commerce Store with Payment Gateway');
      setDetails('Development of a complete online store with shopping cart, administrator stock manager, customer accounts, and secure checkout payment gateway integration.');
      setTechStack(['Next.js', 'Tailwind CSS', 'MongoDB', 'Node.js', 'Stripe']);
      setScopeOfWork([
        'Design interactive shopping cart and user checkout interfaces',
        'Integrate secure Stripe/local payment gateway card processing APIs',
        'Create robust administrator product inventory and order logs panel',
        'Set up automated transactional invoices and order confirmation receipts'
      ]);
      setTimeline([
        { phase: 'UX/UI Wireframes & Payment API Configuration', duration: '1 week' },
        { phase: 'Cart & Payment Checkout Coding Development', duration: '2 weeks' },
        { phase: 'Deployment & Store launch', duration: '1 week' },
        { phase: 'Buffer & Real-time testing', duration: '2 weeks' }
      ]);
      setItems([
        { description: 'E-commerce Platform Development with secure Payment Gateway', quantity: 1, price: 100000 }
      ]);
      setPaymentTerms([
        { milestone: 'Initial Deposit', percentage: 40 },
        { milestone: 'Payment integration milestone', percentage: 40 },
        { milestone: 'Deployment & Handover', percentage: 20 }
      ]);
      setProposalCurrency('LKR');
    } else if (type === 'basic_mobile') {
      setTitle('Basic Mobile Application');
      setDetails('Development of a cross-platform mobile application displaying static/semi-dynamic feeds and basic contact layouts.');
      setTechStack(['React Native', 'TypeScript', 'Node.js', 'Express']);
      setScopeOfWork([
        'Develop cross-platform application (iOS & Android) layouts',
        'Integrate state-management and screen navigation routes',
        'Configure app store deployment assets and configurations',
        'Verify responsive layout across multiple displays'
      ]);
      setTimeline([
        { phase: 'UI Design & Wireframing', duration: '1 week' },
        { phase: 'React Native Layout coding development', duration: '3 weeks' },
        { phase: 'App Store Submission & QA testing', duration: '1 week' },
        { phase: 'Buffer & App Store Release', duration: '1 week' }
      ]);
      setItems([
        { description: 'Basic Mobile Application Development', quantity: 1, price: 300000 }
      ]);
      setPaymentTerms([
        { milestone: 'Initial Deposit', percentage: 50 },
        { milestone: 'Final App Store Release', percentage: 50 }
      ]);
      setProposalCurrency('LKR');
    } else if (type === 'mid_mobile') {
      setTitle('Mid-Level Dynamic Mobile Application');
      setDetails('Development of a dynamic mobile application with customer user profiles, push notifications, and remote backend API services.');
      setTechStack(['React Native', 'TypeScript', 'Node.js', 'Express', 'MongoDB']);
      setScopeOfWork([
        'Implement secure JWT authentication (Sign up / Login)',
        'Configure server-side Push Notifications (FCM / APNS)',
        'Integrate database backend and secure server APIs',
        'Design dashboard user interface and dynamic content feeds'
      ]);
      setTimeline([
        { phase: 'UI/UX Design & Backend Schema Setup', duration: '2 weeks' },
        { phase: 'Core App coding development & API integration', duration: '4 weeks' },
        { phase: 'Store Submission & Beta testing', duration: '2 weeks' },
        { phase: 'Buffer & App Store Release', duration: '2 weeks' }
      ]);
      setItems([
        { description: 'Mid-Level Dynamic Mobile Application Development', quantity: 1, price: 300000 }
      ]);
      setPaymentTerms([
        { milestone: 'Initial Deposit', percentage: 30 },
        { milestone: 'Backend & Core App milestone', percentage: 40 },
        { milestone: 'App Store Release & final handoff', percentage: 30 }
      ]);
      setProposalCurrency('LKR');
    }
  };

  const handleAddCustomTech = () => {
    if (customTech.trim() && !techStack.includes(customTech.trim())) {
      setTechStack([...techStack, customTech.trim()]);
      setCustomTech('');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [propRes, leadRes, clientRes] = await Promise.all([
        fetch('/api/proposals'),
        fetch('/api/leads'),
        fetch('/api/clients'),
      ]);
      const propData = await propRes.json();
      const leadData = await leadRes.json();
      const clientData = await clientRes.json();

      setProposals(Array.isArray(propData) ? propData : []);
      setLeads(Array.isArray(leadData) ? leadData : []);
      setClients(Array.isArray(clientData) ? clientData : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTargetChange = (val: string) => {
    setSelectedTarget(val);
    if (val.startsWith('lead:')) {
      setLeadId(val.substring(5));
      setClientId('');
    } else if (val.startsWith('client:')) {
      setClientId(val.substring(7));
      setLeadId('');
    } else {
      setLeadId('');
      setClientId('');
    }
  };

  const handleEditClick = (proposal: Proposal) => {
    setEditingProposalId(proposal._id);
    
    if (proposal.clientId) {
      const cid = typeof proposal.clientId === 'object' ? proposal.clientId._id : (proposal.clientId || '');
      setClientId(cid);
      setLeadId('');
      setSelectedTarget(`client:${cid}`);
    } else {
      const lid = typeof proposal.leadId === 'object' ? proposal.leadId._id : (proposal.leadId || '');
      setLeadId(lid);
      setClientId('');
      setSelectedTarget(lid ? `lead:${lid}` : '');
    }

    setTitle(proposal.title);
    setDetails(proposal.details || '');
    setItems(proposal.items || [{ description: '', quantity: 1, price: 0 }]);
    setTechStack(proposal.techStack || []);
    setScopeOfWork(proposal.scopeOfWork || []);
    setTimeline(proposal.timeline || []);
    setPaymentTerms(proposal.paymentTerms || []);
    setProposalCurrency(proposal.currency || 'LKR');
    setFormStep(1);
    setShowAddModal(true);
  };

  const handleDeleteClick = async (id: string) => {
    if (!confirm('Are you sure you want to delete this proposal?')) return;
    try {
      const res = await fetch(`/api/proposals/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to delete');
      }
      await fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAddItem = () => {
    setItems([...items, { description: '', quantity: 1, price: 0 }]);
  };

  const handleRemoveItem = (index: number) => {
    const next = [...items];
    next.splice(index, 1);
    setItems(next);
  };

  const handleItemChange = (index: number, field: keyof ProposalItem, value: any) => {
    const next = [...items];
    if (field === 'quantity') {
      next[index].quantity = parseInt(value) || 0;
    } else if (field === 'price') {
      next[index].price = parseFloat(value) || 0;
    } else {
      next[index].description = value;
    }
    setItems(next);
  };

  const handleAddScope = () => setScopeOfWork([...scopeOfWork, '']);
  const handleRemoveScope = (index: number) => {
    const next = [...scopeOfWork];
    next.splice(index, 1);
    setScopeOfWork(next);
  };
  const handleScopeChange = (index: number, val: string) => {
    const next = [...scopeOfWork];
    next[index] = val;
    setScopeOfWork(next);
  };

  const handleAddTimeline = () => setTimeline([...timeline, { phase: '', duration: '' }]);
  const handleRemoveTimeline = (index: number) => {
    const next = [...timeline];
    next.splice(index, 1);
    setTimeline(next);
  };
  const handleTimelineChange = (index: number, field: 'phase' | 'duration', val: string) => {
    const next = [...timeline];
    next[index][field] = val;
    setTimeline(next);
  };

  const handleAddPaymentTerm = () => setPaymentTerms([...paymentTerms, { milestone: '', percentage: 0 }]);
  const handleRemovePaymentTerm = (index: number) => {
    const next = [...paymentTerms];
    next.splice(index, 1);
    setPaymentTerms(next);
  };
  const handlePaymentTermChange = (index: number, field: 'milestone' | 'percentage', val: any) => {
    const next = [...paymentTerms];
    if (field === 'percentage') {
      next[index].percentage = parseInt(val) || 0;
    } else {
      next[index].milestone = val;
    }
    setPaymentTerms(next);
  };

  const toggleTech = (tech: string) => {
    if (techStack.includes(tech)) {
      setTechStack(techStack.filter((t) => t !== tech));
    } else {
      setTechStack([...techStack, tech]);
    }
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  };

  const handleCreateProposal = async (e: React.FormEvent, versionize: boolean = false) => {
    e.preventDefault();
    if ((!leadId && !clientId) || !title || items.length === 0) return;

    setSubmitting(true);
    const totalAmount = calculateTotal();

    const computedPaymentTerms = paymentTerms.map((term) => ({
      milestone: term.milestone,
      percentage: term.percentage,
      amount: Math.round(totalAmount * (term.percentage / 100))
    }));

    try {
      let res;
      if (editingProposalId) {
        res = await fetch(`/api/proposals/${editingProposalId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            leadId: leadId || undefined,
            clientId: clientId || undefined,
            title,
            details,
            items,
            totalAmount,
            currency: proposalCurrency,
            techStack,
            timeline,
            scopeOfWork: scopeOfWork.filter(s => s.trim() !== ''),
            paymentTerms: computedPaymentTerms,
            versionize,
          }),
        });
      } else {
        res = await fetch('/api/proposals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            leadId: leadId || undefined,
            clientId: clientId || undefined,
            title,
            details,
            items,
            totalAmount,
            currency: proposalCurrency,
            techStack,
            timeline,
            scopeOfWork: scopeOfWork.filter(s => s.trim() !== ''),
            paymentTerms: computedPaymentTerms,
          }),
        });
      }

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to save proposal');
      }

      // Reset
      setLeadId('');
      setClientId('');
      setSelectedTarget('');
      setTitle('');
      setDetails('');
      setItems([{ description: 'Website Design & Development', quantity: 1, price: 60000 }]);
      setTechStack(['Next.js', 'Tailwind CSS', 'Framer Motion']);
      setScopeOfWork([
        'Establish engaging online presence with responsive designs',
        'Develop professional website matching brand guidelines',
        'Implement Call Scheduling system for booking online consultations',
        'Apply Search Engine Optimization (SEO) best practices',
        'Integrate Google Analytics to track user engagement metrics'
      ]);
      setTimeline([
        { phase: 'Designing & Development', duration: '1 week' },
        { phase: 'SEO Content Writing', duration: '1 week' },
        { phase: 'Original Content Integration', duration: '1 week' },
        { phase: 'Quality assurance & Deployment', duration: '1 week' },
        { phase: 'Buffer Time', duration: '2 weeks' }
      ]);
      setPaymentTerms([
        { milestone: 'Initial Deposit', percentage: 50 },
        { milestone: 'Final Payment', percentage: 50 }
      ]);
      setProposalCurrency('LKR');
      setEditingProposalId(null);
      setFormStep(1);
      setShowAddModal(false);
      await fetchData();
    } catch (err: any) {
      alert(err.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const copyShareLink = async (proposal: Proposal) => {
    const link = `${window.location.origin}/proposals/share/${proposal.token}`;
    navigator.clipboard.writeText(link);
    setCopiedId(proposal._id);
    setTimeout(() => setCopiedId(null), 2000);

    if (proposal.status === 'saved') {
      try {
        await fetch(`/api/proposals/${proposal._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'shared' }),
        });
        await fetchData();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const formatCurrency = (amount: number, curr?: 'USD' | 'LKR' | 'GBP' | 'AUD') => {
    const c = curr || proposalCurrency;
    if (c === 'LKR') {
      return `Rs. ${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} LKR`;
    }
    if (c === 'GBP') {
      return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(amount);
    }
    if (c === 'AUD') {
      return new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(amount);
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <FileText size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Proposals</h1>
            <p className="text-xs text-muted-foreground">Draft project proposals, share secure links, and capture client signatures.</p>
          </div>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md shadow-primary/20 hover:opacity-90 transition-opacity"
        >
          <Plus size={16} />
          <span>New Proposal</span>
        </button>
      </div>

      {/* Proposals list */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="animate-spin text-primary" size={28} />
        </div>
      ) : proposals.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-16 text-center text-muted-foreground">
          No proposals drafted yet. Click &quot;New Proposal&quot; to begin.
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-muted/40 border-b border-border text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  <th className="px-6 py-4">Proposal Info</th>
                  <th className="px-6 py-4">Client / Company</th>
                  <th className="px-6 py-4">Total Budget</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Created Date</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {proposals.map((proposal) => (
                  <tr key={proposal._id} className="hover:bg-muted/10 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-foreground truncate max-w-xs flex items-center gap-1.5">
                          {proposal.title}
                          {proposal.version && (
                            <span className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground text-[9px] font-bold">
                              {proposal.version}
                            </span>
                          )}
                        </span>
                        <span className="text-xs text-muted-foreground">{proposal.items.length} scope items</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-foreground">
                          {proposal.clientId ? proposal.clientId.contactName : proposal.leadId?.name || 'N/A'}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {proposal.clientId ? proposal.clientId.companyName : proposal.leadId?.company || 'N/A'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-foreground">
                      {formatCurrency(proposal.totalAmount, proposal.currency)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          proposal.status === 'saved'
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400'
                            : proposal.status === 'shared'
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400'
                            : proposal.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-400'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-900/20 dark:text-rose-400'
                        }`}
                      >
                        {proposal.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-muted-foreground">
                      {new Date(proposal.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => copyShareLink(proposal)}
                          className="p-2 rounded-lg border border-border text-muted-foreground hover:bg-secondary hover:text-foreground transition-all cursor-pointer"
                          title="Copy Share Link"
                        >
                          {copiedId === proposal._id ? (
                            <Check size={14} className="text-emerald-500" />
                          ) : (
                            <Copy size={14} />
                          )}
                        </button>
                        <button
                          onClick={() => handleSendEmail(proposal)}
                          disabled={sendingEmailId !== null}
                          className="p-2 rounded-lg border border-border text-muted-foreground hover:bg-secondary hover:text-foreground transition-all cursor-pointer disabled:opacity-50"
                          title="Send Proposal via Email"
                        >
                          {sendingEmailId === proposal._id ? (
                            <Loader2 size={14} className="animate-spin text-primary" />
                          ) : emailSuccessId === proposal._id ? (
                            <Check size={14} className="text-emerald-500 animate-pulse" />
                          ) : (
                            <Send size={14} />
                          )}
                        </button>
                        <a
                          href={`/proposals/share/${proposal.token}`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 rounded-lg border border-border text-muted-foreground hover:bg-secondary hover:text-foreground transition-all"
                          title="View Client Portal"
                        >
                          <Eye size={14} />
                        </a>
                        {proposal.status !== 'completed' && (
                          <>
                            <button
                              onClick={() => handleEditClick(proposal)}
                              className="p-2 rounded-lg border border-border text-muted-foreground hover:bg-secondary hover:text-foreground transition-all"
                              title="Edit Proposal"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(proposal._id)}
                              className="p-2 rounded-lg border border-border text-muted-foreground hover:bg-rose-500/10 hover:text-rose-500 transition-all"
                              title="Delete Proposal"
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Draft Proposal Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border w-full max-w-2xl rounded-2xl shadow-xl overflow-hidden animate-zoom-in max-h-[90vh] flex flex-col">
            
            {/* Modal Header with Stepper Progress */}
            <div className="px-6 py-4 border-b border-border bg-muted/40 shrink-0">
              <div className="flex justify-between items-center mb-3">
                <span className="font-extrabold text-foreground text-base">Draft Project Proposal</span>
                <button
                  onClick={() => {
                    setFormStep(1);
                    setEditingProposalId(null);
                    setShowAddModal(false);
                  }}
                  className="text-muted-foreground hover:text-foreground text-sm font-semibold"
                >
                  ✕
                </button>
              </div>

              {/* Template Import Action Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 my-2.5 bg-primary/5 p-3 rounded-xl border border-primary/20">
                <span className="text-[11px] text-muted-foreground font-medium">Want to import a project proposal template?</span>
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      loadTemplate(e.target.value);
                      e.target.value = ''; // Reset select
                    }
                  }}
                  className="text-xs p-2 rounded-lg border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-primary font-semibold"
                >
                  <option value="">-- Choose Template --</option>
                  <option value="basic_static">Basic Static Website (60k LKR)</option>
                  <option value="dynamic_website">Dynamic Website (80k LKR)</option>
                  <option value="ecommerce_no_pay">E-commerce without Payment Gateway (90k LKR)</option>
                  <option value="ecommerce_pay">E-commerce with Payment Gateway (100k LKR)</option>
                  <option value="basic_mobile">Basic Mobile App (300k LKR)</option>
                  <option value="mid_mobile">Mid-level Mobile App (300k LKR)</option>
                </select>
              </div>
              
              {/* Visual Steps Indicator */}
              <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground mt-2 border-t border-border/40 pt-3">
                <div className="flex items-center gap-1.5">
                  <span className={`h-5 w-5 rounded-full flex items-center justify-center font-bold text-[10px] ${formStep >= 1 ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>1</span>
                  <span className={formStep === 1 ? 'text-primary' : ''}>Info & Tech</span>
                </div>
                <div className="h-px bg-border flex-1 mx-4" />
                <div className="flex items-center gap-1.5">
                  <span className={`h-5 w-5 rounded-full flex items-center justify-center font-bold text-[10px] ${formStep >= 2 ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>2</span>
                  <span className={formStep === 2 ? 'text-primary' : ''}>Scope & Timeline</span>
                </div>
                <div className="h-px bg-border flex-1 mx-4" />
                <div className="flex items-center gap-1.5">
                  <span className={`h-5 w-5 rounded-full flex items-center justify-center font-bold text-[10px] ${formStep >= 3 ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>3</span>
                  <span className={formStep === 3 ? 'text-primary' : ''}>Pricing & Terms</span>
                </div>
              </div>
            </div>

            <form onSubmit={handleCreateProposal} className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* STEP 1: Basic Info & Tech Stack */}
              {formStep === 1 && (
                <div className="space-y-5 animate-fade-in">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground">Select Target (Lead/Client)</label>
                      <select
                        required
                        value={selectedTarget}
                        onChange={(e) => handleTargetChange(e.target.value)}
                        className="w-full text-xs p-3 rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        <option value="">-- Select Target --</option>
                        <optgroup label="CRM Leads">
                          {leads.filter(l => l.status !== 'converted').map((l) => (
                            <option key={l._id} value={`lead:${l._id}`}>
                              {l.name} ({l.company})
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="Clients">
                          {clients.map((c) => (
                            <option key={c._id} value={`client:${c._id}`}>
                              {c.contactName} ({c.companyName})
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground">Proposal Title</label>
                      <input
                        type="text"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Website Overhaul & SEO Strategy"
                        className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground">Proposal Currency</label>
                      <select
                        value={proposalCurrency}
                        onChange={(e) => setProposalCurrency(e.target.value as 'USD' | 'LKR' | 'GBP' | 'AUD')}
                        className="w-full text-xs p-3 rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        <option value="LKR">LKR (Rs. / Sri Lankan Rupee)</option>
                        <option value="USD">USD ($ / US Dollar)</option>
                        <option value="GBP">GBP (£ / British Pound)</option>
                        <option value="AUD">AUD (A$ / Australian Dollar)</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground">Detailed Description / Pitch</label>
                    <textarea
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder="Describe client objectives, overview, and technical value proposal..."
                      className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary resize-none h-24 text-foreground"
                    />
                  </div>

                  {/* Selected Tech Tags & Custom add */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground">Technology Stack</label>
                    
                    {/* Selected Tags list */}
                    <div className="flex flex-wrap gap-1.5 min-h-[36px] p-2.5 rounded-xl border border-border bg-muted/20">
                      {techStack.length === 0 ? (
                        <span className="text-[10px] text-muted-foreground italic self-center px-1">No technologies selected yet. Click options below or type to add.</span>
                      ) : (
                        techStack.map((tech) => (
                          <span
                            key={tech}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary/10 text-primary font-bold text-[10px]"
                          >
                            {tech}
                            <button
                              type="button"
                              onClick={() => toggleTech(tech)}
                              className="hover:text-foreground font-black ml-1 text-[11px]"
                            >
                              ✕
                            </button>
                          </span>
                        ))
                      )}
                    </div>

                    {/* Quick checkboxes */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
                      {['Next.js', 'Tailwind CSS', 'Framer Motion', 'MongoDB', 'React', 'TypeScript', 'Node.js', 'Express'].map((tech) => {
                        const isChecked = techStack.includes(tech);
                        return (
                          <div
                            key={tech}
                            onClick={() => toggleTech(tech)}
                            className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer select-none transition-all ${
                              isChecked
                                ? 'border-primary bg-primary/5 text-primary'
                                : 'border-border text-muted-foreground hover:bg-secondary/40'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              readOnly
                              className="accent-primary h-3 w-3 shrink-0"
                            />
                            <span className="text-[10px] font-bold">{tech}</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Custom tech input */}
                    <div className="flex gap-2 mt-2">
                      <input
                        type="text"
                        value={customTech}
                        onChange={(e) => setCustomTech(e.target.value)}
                        placeholder="Add custom tech stack... (e.g. AWS, PostgreSQL)"
                        className="flex-1 text-xs px-3 py-2 rounded-xl border border-border bg-transparent text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddCustomTech();
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomTech}
                        className="px-3.5 py-2 rounded-xl bg-secondary text-foreground text-xs font-semibold hover:bg-secondary/80 border border-border transition-colors"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Scope of Work & Timeline */}
              {formStep === 2 && (
                <div className="space-y-6 animate-fade-in">
                  
                  {/* Scope list builder */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center border-b border-border pb-1">
                      <label className="text-xs font-bold text-foreground">Project Deliverables & Features</label>
                      <button
                        type="button"
                        onClick={handleAddScope}
                        className="text-[10px] uppercase font-bold text-primary hover:underline"
                      >
                        + Add Deliverable
                      </button>
                    </div>

                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {scopeOfWork.map((scope, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="text"
                            required
                            value={scope}
                            onChange={(e) => handleScopeChange(idx, e.target.value)}
                            placeholder="e.g. Implement mDNS local resolving"
                            className="flex-1 text-xs p-2 rounded-xl border border-border bg-transparent text-foreground focus:outline-none focus:border-primary"
                          />
                          {scopeOfWork.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveScope(idx)}
                              className="text-muted-foreground hover:text-rose-500 transition-colors"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Timeline list builder */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center border-b border-border pb-1">
                      <label className="text-xs font-bold text-foreground">Project Milestones & Timeline</label>
                      <button
                        type="button"
                        onClick={handleAddTimeline}
                        className="text-[10px] uppercase font-bold text-primary hover:underline"
                      >
                        + Add Phase
                      </button>
                    </div>

                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {timeline.map((time, idx) => (
                        <div key={idx} className="flex items-center gap-3 bg-muted/10 p-2.5 rounded-xl border border-border/40">
                          <input
                            type="text"
                            required
                            value={time.phase}
                            onChange={(e) => handleTimelineChange(idx, 'phase', e.target.value)}
                            placeholder="Phase description..."
                            className="flex-1 text-xs bg-transparent border-0 border-b border-border/60 pb-1 focus:outline-none focus:border-primary text-foreground"
                          />
                          <input
                            type="text"
                            required
                            value={time.duration}
                            onChange={(e) => handleTimelineChange(idx, 'duration', e.target.value)}
                            placeholder="e.g. 1 week"
                            className="w-28 text-xs bg-transparent border-0 border-b border-border/60 pb-1 focus:outline-none focus:border-primary text-center text-foreground"
                          />
                          {timeline.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveTimeline(idx)}
                              className="text-muted-foreground hover:text-rose-500 transition-colors"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: Pricing & Payments */}
              {formStep === 3 && (
                <div className="space-y-6 animate-fade-in">
                  
                  {/* Pricing Editor */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center border-b border-border pb-1">
                      <label className="text-xs font-bold text-foreground">Pricing & Service Line Items</label>
                      <button
                        type="button"
                        onClick={handleAddItem}
                        className="text-[10px] uppercase font-bold text-primary hover:underline"
                      >
                        + Add Service Item
                      </button>
                    </div>

                    <div className="space-y-3 max-h-40 overflow-y-auto pr-1">
                      {items.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 bg-muted/20 border border-border/40 p-3 rounded-xl">
                          <input
                            type="text"
                            required
                            value={item.description}
                            onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                            placeholder="Pricing scope description..."
                            className="flex-1 text-xs bg-transparent border-0 border-b border-border/60 pb-1 focus:outline-none focus:border-primary text-foreground"
                          />
                          <input
                            type="number"
                            required
                            min="1"
                            value={item.quantity}
                            onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                            className="w-12 text-xs bg-transparent border-0 border-b border-border/60 pb-1 focus:outline-none focus:border-primary text-center text-foreground"
                          />
                          <input
                            type="number"
                            required
                            min="0"
                            step="0.01"
                            value={item.price}
                            onChange={(e) => handleItemChange(idx, 'price', e.target.value)}
                            className="w-20 text-xs bg-transparent border-0 border-b border-border/60 pb-1 focus:outline-none focus:border-primary text-right text-foreground"
                          />
                          {items.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(idx)}
                              className="text-muted-foreground hover:text-rose-500 transition-colors"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Payment Milestone Terms */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center border-b border-border pb-1">
                      <label className="text-xs font-bold text-foreground">Milestone Payment Terms</label>
                      <button
                        type="button"
                        onClick={handleAddPaymentTerm}
                        className="text-[10px] uppercase font-bold text-primary hover:underline"
                      >
                        + Add Milestone
                      </button>
                    </div>

                    <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                      {paymentTerms.map((term, idx) => {
                        const total = calculateTotal();
                        const milestoneAmount = Math.round(total * (term.percentage / 100));
                        return (
                          <div key={idx} className="flex items-center gap-3 bg-muted/10 p-2.5 rounded-xl border border-border/40">
                            <input
                              type="text"
                              required
                              value={term.milestone}
                              onChange={(e) => handlePaymentTermChange(idx, 'milestone', e.target.value)}
                              placeholder="e.g. Initial Deposit"
                              className="flex-1 text-xs bg-transparent border-0 border-b border-border/60 pb-1 focus:outline-none focus:border-primary text-foreground"
                            />
                            <div className="w-20 flex items-center">
                              <input
                                type="number"
                                required
                                min="0"
                                max="100"
                                value={term.percentage}
                                onChange={(e) => handlePaymentTermChange(idx, 'percentage', e.target.value)}
                                className="w-12 text-xs bg-transparent border-0 border-b border-border/60 pb-1 focus:outline-none focus:border-primary text-center text-foreground"
                              />
                              <span className="text-xs text-muted-foreground ml-1">%</span>
                            </div>
                            <span className="w-24 text-right text-xs font-bold text-foreground">
                              {formatCurrency(milestoneAmount)}
                            </span>
                            {paymentTerms.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemovePaymentTerm(idx)}
                                className="text-muted-foreground hover:text-rose-500 transition-colors"
                              >
                                ✕
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Stepper Navigation Footer Buttons */}
              <div className="flex justify-between items-center border-t border-border pt-4 bg-muted/10 p-4 rounded-xl shrink-0">
                <div className="flex flex-col">
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Estimated Total</span>
                  <span className="text-xl font-black text-foreground">{formatCurrency(calculateTotal())}</span>
                </div>
                <div className="flex gap-2">
                  {formStep > 1 && (
                    <button
                      type="button"
                      onClick={() => setFormStep(formStep - 1)}
                      className="px-4 py-2 text-xs font-semibold border border-border rounded-xl hover:bg-secondary transition-colors text-foreground"
                    >
                      Back
                    </button>
                  )}
                  {formStep < 3 ? (
                    <button
                      type="button"
                      onClick={() => {
                        // Check basic required fields before moving forward
                        if (formStep === 1 && (!selectedTarget || !title)) {
                          alert('Please select a Target (Lead or Client) and enter a proposal title.');
                          return;
                        }
                        setFormStep(formStep + 1);
                      }}
                      className="px-4 py-2 text-xs font-semibold bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity"
                    >
                      Next Step
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setFormStep(1);
                          setEditingProposalId(null);
                          setShowAddModal(false);
                        }}
                        className="px-4 py-2 text-xs font-semibold text-muted-foreground border border-border rounded-xl hover:bg-secondary transition-colors"
                      >
                        Cancel
                      </button>
                      {editingProposalId ? (
                        <>
                          <button
                            type="button"
                            onClick={(e) => handleCreateProposal(e, false)}
                            disabled={submitting}
                            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity"
                          >
                            {submitting ? (
                              <Loader2 size={12} className="animate-spin" />
                            ) : (
                              <Send size={12} />
                            )}
                            <span>Save Changes</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleCreateProposal(e, true)}
                            disabled={submitting}
                            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors"
                          >
                            {submitting ? (
                              <Loader2 size={12} className="animate-spin" />
                            ) : (
                              <Plus size={12} />
                            )}
                            <span>Save as New Version</span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="submit"
                          disabled={submitting}
                          className="flex items-center gap-1.5 px-6 py-2 text-xs font-semibold bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity"
                        >
                          {submitting ? (
                            <Loader2 size={12} className="animate-spin" />
                          ) : (
                            <Send size={12} />
                          )}
                          <span>Save & Share</span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

