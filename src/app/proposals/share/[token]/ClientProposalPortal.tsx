'use client';

import React, { useEffect, useState } from 'react';
import ClientSignatureCanvas from '@/components/ClientSignatureCanvas';
import { FileText, Award, Calendar, CheckCircle2, ShieldCheck, Loader2 } from 'lucide-react';

interface ProposalItem {
  description: string;
  quantity: number;
  price: number;
}

interface Proposal {
  _id: string;
  leadId?: {
    name: string;
    company: string;
    email: string;
    phone: string;
  };
  clientId?: {
    contactName: string;
    companyName: string;
    email: string;
    phone: string;
  };
  title: string;
  details: string;
  items: ProposalItem[];
  totalAmount: number;
  status: 'draft' | 'sent' | 'approved' | 'declined';
  token: string;
  currency?: 'USD' | 'LKR';
  techStack?: string[];
  scopeOfWork?: string[];
  timeline?: { phase: string; duration: string }[];
  paymentTerms?: { milestone: string; percentage: number; amount: number }[];
}

export default function ClientProposalPortal({ token }: { token: string }) {
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Signature form states
  const [signatureName, setSignatureName] = useState('');
  const [signatureEmail, setSignatureEmail] = useState('');
  const [signaturePhone, setSignaturePhone] = useState('');
  const [signatureData, setSignatureData] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [isApproved, setIsApproved] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'tech' | 'scope' | 'timeline' | 'pricing'>('overview');

  useEffect(() => {
    async function fetchProposal() {
      try {
        const res = await fetch(`/api/proposals/share/${token}`);
        if (!res.ok) {
          throw new Error('This proposal link is invalid or has expired.');
        }
        const data = await res.json();
        setProposal(data);
        if (data.status === 'completed') {
          setIsApproved(true);
          setSignatureName(data.signatureName || '');
          setSignatureEmail(data.signatureEmail || '');
          setSignaturePhone(data.signaturePhone || '');
        } else if (data.clientId) {
          setSignatureName(data.clientId.contactName || '');
          setSignatureEmail(data.clientId.email || '');
          setSignaturePhone(data.clientId.phone || '');
        } else if (data.leadId) {
          // Pre-populate signatory fields with Lead info as defaults
          setSignatureName(data.leadId.name || '');
          setSignatureEmail(data.leadId.email || '');
          setSignaturePhone(data.leadId.phone || '');
        }
      } catch (err: any) {
        setErrorMsg(err.message || 'Failed to load proposal details.');
      } finally {
        setLoading(false);
      }
    }
    fetchProposal();
  }, [token]);

  const handleApprove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposal || !signatureName || !signatureData || !signatureEmail || !signaturePhone) return;

    setSubmitting(true);
    setErrorMsg('');

    try {
      const res = await fetch(`/api/proposals/share/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          signatureName,
          signatureEmail,
          signaturePhone,
          signatureData,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit approval.');
      }

      setIsApproved(true);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (amount: number, curr?: 'USD' | 'LKR') => {
    const c = curr || proposal?.currency || 'USD';
    if (c === 'LKR') {
      return `Rs. ${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} LKR`;
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fff7ed] flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 animate-pulse">
          <Loader2 className="animate-spin text-primary" size={32} />
          <span className="text-sm font-semibold text-muted-foreground">Securing encrypted proposal portal...</span>
        </div>
      </div>
    );
  }

  if (errorMsg && !proposal) {
    return (
      <div className="min-h-screen bg-[#fff7ed] flex items-center justify-center p-6 text-center">
        <div className="bg-card border border-border p-8 rounded-2xl max-w-md shadow-lg space-y-4">
          <div className="text-rose-500 font-extrabold text-5xl">✕</div>
          <h2 className="font-extrabold text-lg text-foreground">Access Denied</h2>
          <p className="text-xs text-muted-foreground">{errorMsg}</p>
        </div>
      </div>
    );
  }

  if (isApproved && proposal) {
    return (
      <div className="min-h-screen bg-[#fff7ed] flex items-center justify-center p-6 text-center animate-fade-in">
        <div className="bg-card border border-border p-8 rounded-3xl max-w-lg shadow-xl space-y-6">
          <div className="flex justify-center">
            <div className="h-16 w-16 bg-emerald-100 dark:bg-emerald-950/20 text-emerald-600 rounded-full flex items-center justify-center animate-bounce">
              <CheckCircle2 size={36} />
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-black text-foreground">Proposal Signed & Approved!</h1>
            <p className="text-xs text-muted-foreground mt-2">
              Thank you, {proposal.clientId ? proposal.clientId.contactName : proposal.leadId?.name || 'Partner'}. Your digital signature has been verified and registered.
            </p>
          </div>

          <div className="bg-secondary/40 border border-border/60 p-4 rounded-2xl text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground font-semibold">Account:</span>
              <span className="font-bold text-foreground">
                {proposal.clientId ? proposal.clientId.companyName : proposal.leadId?.company || 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground font-semibold">Project Scope:</span>
              <span className="font-bold text-foreground">{proposal.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground font-semibold">Approved Amount:</span>
              <span className="font-bold text-primary">{formatCurrency(proposal.totalAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground font-semibold">Signatory:</span>
              <span className="font-bold text-foreground">{signatureName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground font-semibold">Contact Email:</span>
              <span className="font-bold text-foreground">{signatureEmail}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground font-semibold">Contact Phone:</span>
              <span className="font-bold text-foreground">{signaturePhone}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground font-semibold">Verification Token:</span>
              <span className="font-mono text-[10px] text-muted-foreground truncate max-w-[200px]">
                {token}
              </span>
            </div>
          </div>

          <div className="pt-2">
            <span className="text-[10px] text-muted-foreground flex items-center justify-center gap-1">
              <ShieldCheck size={12} className="text-emerald-500" /> Secure digital agreement issued by Tribetek
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fff7ed] dark:bg-stone-950 py-10 px-4 md:px-8">
      <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
        {/* Top Header info */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card border border-border p-6 rounded-3xl shadow-sm">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground font-black text-2xl shadow-md">
              T
            </div>
            <div className="flex flex-col">
              <span className="font-black text-xl tracking-tight text-foreground">
                Tribetek<span className="text-primary font-light">ERP</span>
              </span>
              <span className="text-[9px] text-muted-foreground uppercase tracking-widest font-semibold">
                Client Proposals Portal
              </span>
            </div>
          </div>
          <div className="text-xs text-muted-foreground flex flex-col md:items-end">
            <span className="flex items-center gap-1 font-semibold text-foreground">
              <Award size={13} className="text-primary" /> SECURED LINK
            </span>
            <span>Ref: {proposal?._id.slice(-6).toUpperCase()}</span>
          </div>
        </div>

        {/* Main Proposal Body */}
        {proposal && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Proposal Details (Left 2 columns) */}
            <div className="lg:col-span-2 bg-card border border-border rounded-3xl p-6 md:p-8 space-y-6 shadow-sm">
              <div>
                <span className="text-[10px] font-bold text-primary uppercase tracking-wider">PROJECT PROPOSAL</span>
                <h1 className="text-2xl font-black text-foreground mt-1 leading-tight">{proposal.title}</h1>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-2">
                  <Calendar size={13} />
                  <span>
                    Issued to {proposal.clientId ? proposal.clientId.contactName : proposal.leadId?.name || 'N/A'} ({proposal.clientId ? proposal.clientId.companyName : proposal.leadId?.company || 'N/A'})
                  </span>
                </div>
              </div>

              {proposal.details && (
                <div className="border-t border-border pt-4">
                  <h3 className="text-xs uppercase font-bold tracking-wider text-muted-foreground mb-2">Scope of Services</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {proposal.details}
                  </p>
                </div>
              )}

              {/* Technology Stack */}
              {proposal.techStack && proposal.techStack.length > 0 && (
                <div className="border-t border-border pt-4">
                  <h3 className="text-xs uppercase font-bold tracking-wider text-muted-foreground mb-2.5">Technology Stack</h3>
                  <div className="flex flex-wrap gap-2">
                    {proposal.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* TABS NAVIGATION */}
              <div className="border-t border-border pt-4 flex flex-wrap gap-2">
                {[
                  { id: 'overview', label: '1. Overview' },
                  { id: 'tech', label: '2. Tech Stack' },
                  { id: 'scope', label: '3. Scope' },
                  { id: 'timeline', label: '4. Timeline' },
                  { id: 'pricing', label: '5. Pricing & Terms' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                      activeTab === tab.id
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-muted-foreground bg-secondary/30 hover:bg-secondary hover:text-foreground'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* TAB 1: OVERVIEW */}
              {activeTab === 'overview' && proposal.details && (
                <div className="border-t border-border pt-4 space-y-2 animate-fade-in">
                  <h3 className="text-xs uppercase font-bold tracking-wider text-muted-foreground">Scope of Services</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {proposal.details}
                  </p>
                </div>
              )}

              {/* TAB 2: TECH STACK */}
              {activeTab === 'tech' && (
                <div className="border-t border-border pt-4 space-y-2.5 animate-fade-in">
                  <h3 className="text-xs uppercase font-bold tracking-wider text-muted-foreground">Technology Stack</h3>
                  {proposal.techStack && proposal.techStack.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {proposal.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="px-3 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground italic">No technology stack specified.</p>
                  )}
                </div>
              )}

              {/* TAB 3: SCOPE & DELIVERABLES */}
              {activeTab === 'scope' && (
                <div className="border-t border-border pt-4 space-y-3 animate-fade-in">
                  <h3 className="text-xs uppercase font-bold tracking-wider text-muted-foreground">Project Scope & Deliverables</h3>
                  {proposal.scopeOfWork && proposal.scopeOfWork.length > 0 ? (
                    <div className="grid grid-cols-1 gap-2">
                      {proposal.scopeOfWork.map((scope, idx) => (
                        <div key={idx} className="flex items-start gap-2.5 text-sm text-muted-foreground bg-muted/10 p-3 rounded-xl border border-border/40">
                          <CheckCircle2 size={16} className="text-primary shrink-0 mt-0.5" />
                          <span>{scope}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground italic">No deliverables list specified.</p>
                  )}
                </div>
              )}

              {/* TAB 4: TIMELINE */}
              {activeTab === 'timeline' && (
                <div className="border-t border-border pt-4 space-y-3 animate-fade-in">
                  <h3 className="text-xs uppercase font-bold tracking-wider text-muted-foreground">Project Timeline & Phase Schedule</h3>
                  {proposal.timeline && proposal.timeline.length > 0 ? (
                    <div className="overflow-hidden border border-border/60 rounded-2xl">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-muted/40 border-b border-border font-semibold text-muted-foreground uppercase tracking-wider">
                            <th className="px-4 py-3">Phase / Milestone</th>
                            <th className="px-4 py-3 text-right">Expected Duration</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border text-sm">
                          {proposal.timeline.map((item, idx) => (
                            <tr key={idx} className="hover:bg-muted/10 transition-colors">
                              <td className="px-4 py-3 font-semibold text-foreground">{item.phase}</td>
                              <td className="px-4 py-3 text-right text-muted-foreground font-medium">{item.duration}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground italic">No project timeline specified.</p>
                  )}
                </div>
              )}

              {/* TAB 5: PRICING & TERMS */}
              {activeTab === 'pricing' && (
                <div className="border-t border-border pt-4 space-y-6 animate-fade-in">
                  {/* Service Line Items */}
                  <div className="space-y-3">
                    <h3 className="text-xs uppercase font-bold tracking-wider text-muted-foreground">Service Line Items & Pricing</h3>
                    <div className="space-y-3">
                      {proposal.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center bg-muted/20 border border-border/40 p-4 rounded-2xl text-sm">
                          <div className="flex flex-col min-w-0 pr-4">
                            <span className="font-semibold text-foreground truncate">{item.description}</span>
                            <span className="text-xs text-muted-foreground mt-0.5">Quantity: {item.quantity}</span>
                          </div>
                          <span className="font-bold text-foreground shrink-0">{formatCurrency(item.quantity * item.price, proposal.currency)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Total Display */}
                  <div className="flex justify-between items-center bg-primary/5 p-5 rounded-2xl">
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground uppercase font-semibold">Grand Total Budget</span>
                      <span className="text-2xl font-black text-primary">{formatCurrency(proposal.totalAmount, proposal.currency)}</span>
                    </div>
                    <FileText className="text-primary/30" size={32} />
                  </div>

                  {/* Milestone Payment Terms */}
                  {proposal.paymentTerms && proposal.paymentTerms.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs uppercase font-bold tracking-wider text-muted-foreground">Milestone Payment Schedule</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {proposal.paymentTerms.map((term, idx) => (
                          <div key={idx} className="bg-muted/20 border border-border/40 p-4 rounded-2xl flex flex-col justify-between space-y-2">
                            <div className="flex justify-between items-start">
                              <span className="font-semibold text-sm text-foreground leading-tight">{term.milestone}</span>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary uppercase shrink-0">
                                {term.percentage}%
                              </span>
                            </div>
                            <div className="border-t border-border/40 pt-2 flex justify-between items-baseline">
                              <span className="text-[10px] text-muted-foreground uppercase font-bold">Amount Due</span>
                              <span className="font-extrabold text-sm text-primary">
                                {formatCurrency(term.amount, proposal.currency)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Approval & Signature (Right column) */}
            <div className="bg-card border border-border rounded-3xl p-6 h-fit space-y-6 shadow-sm">
              <div>
                <h2 className="font-extrabold text-lg text-foreground">Sign & Approve</h2>
                <p className="text-xs text-muted-foreground mt-1">
                  Please review the document, write your legal name, sign on the screen, and click approve to finalize this contract.
                </p>
              </div>

              {errorMsg && (
                <div className="p-3 bg-rose-100 text-rose-800 dark:bg-rose-950/30 dark:text-rose-400 rounded-xl text-xs font-semibold">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleApprove} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Authorized Signatory Name</label>
                  <input
                    type="text"
                    required
                    value={signatureName}
                    onChange={(e) => setSignatureName(e.target.value)}
                    placeholder="Type your full legal name"
                    className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Signatory Contact Email</label>
                  <input
                    type="email"
                    required
                    value={signatureEmail}
                    onChange={(e) => setSignatureEmail(e.target.value)}
                    placeholder="contact@company.com"
                    className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Signatory Contact Phone</label>
                  <input
                    type="tel"
                    required
                    value={signaturePhone}
                    onChange={(e) => setSignaturePhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                  />
                </div>

                <ClientSignatureCanvas onChange={setSignatureData} />

                <button
                  type="submit"
                  disabled={submitting || !signatureName || !signatureData || !signatureEmail || !signaturePhone}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm disabled:opacity-50 transition-opacity hover:opacity-90 shadow-md shadow-primary/20"
                >
                  {submitting ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <span>Approve & Sign Agreement</span>
                  )}
                </button>
              </form>

              <div className="border-t border-border pt-4 text-center">
                <span className="text-[10px] text-muted-foreground flex items-center justify-center gap-1 leading-none">
                  <ShieldCheck size={11} className="text-primary" /> Certified electronic agreement system
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
