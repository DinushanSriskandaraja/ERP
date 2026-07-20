'use client';

import React, { useEffect, useState } from 'react';
import { Receipt, Plus, Trash2, CheckCircle2, AlertCircle, Loader2, Send, Check, Eye } from 'lucide-react';
import Link from 'next/link';

interface InvoiceItem {
  description: string;
  quantity: number;
  price: number;
}

interface Invoice {
  _id: string;
  invoiceNumber: string;
  clientId: {
    _id: string;
    companyName: string;
    contactName: string;
  };
  proposalId?: {
    _id: string;
    title: string;
  };
  issueDate: string;
  dueDate: string;
  items: InvoiceItem[];
  totalAmount: number;
  currency?: 'USD' | 'LKR' | 'GBP' | 'AUD';
  status: 'unpaid' | 'paid';
  paymentDate?: string;
  createdAt: string;
}

interface ProposalMilestone {
  milestone: string;
  percentage: number;
  amount: number;
}

interface Proposal {
  _id: string;
  clientId?: {
    _id: string;
  } | string;
  title: string;
  totalAmount: number;
  status: string;
  paymentTerms?: ProposalMilestone[];
  currency?: string;
}

interface Client {
  _id: string;
  companyName: string;
  contactName: string;
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  // Manual Invoice Form
  const [clientId, setClientId] = useState('');
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [selectedProposalId, setSelectedProposalId] = useState('');
  const [selectedMilestoneIndex, setSelectedMilestoneIndex] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [items, setItems] = useState<InvoiceItem[]>([{ description: '', quantity: 1, price: 0 }]);
  const [currency, setCurrency] = useState<'USD' | 'LKR' | 'GBP' | 'AUD'>('USD');
  const [submitting, setSubmitting] = useState(false);
  const [updatingInvoiceId, setUpdatingInvoiceId] = useState<string | null>(null);
  const [sendingEmailId, setSendingEmailId] = useState<string | null>(null);
  const [emailSuccessId, setEmailSuccessId] = useState<string | null>(null);

  const handleSendEmail = async (invoice: Invoice) => {
    setSendingEmailId(invoice._id);
    try {
      const res = await fetch('/api/invoices/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invoiceId: invoice._id }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to send invoice email');
      }

      setEmailSuccessId(invoice._id);
      setTimeout(() => setEmailSuccessId(null), 2500);
    } catch (err: any) {
      alert(err.message || 'Failed to send invoice email');
    } finally {
      setSendingEmailId(null);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [invRes, clientRes, propRes] = await Promise.all([
        fetch('/api/invoices'),
        fetch('/api/clients'),
        fetch('/api/proposals'),
      ]);
      const invData = await invRes.json();
      const clientData = await clientRes.json();
      const propData = await propRes.json();
      setInvoices(Array.isArray(invData) ? invData : []);
      setClients(Array.isArray(clientData) ? clientData : []);
      setProposals(Array.isArray(propData) ? propData : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getInvoicedAmountForProposal = (proposalId: string) => {
    return invoices
      .filter((inv) => {
        const pId = typeof inv.proposalId === 'object' ? inv.proposalId?._id : inv.proposalId;
        return pId === proposalId;
      })
      .reduce((sum, inv) => sum + inv.totalAmount, 0);
  };

  const handleProposalChange = (propId: string) => {
    setSelectedProposalId(propId);
    setSelectedMilestoneIndex('');

    if (!propId) {
      setItems([{ description: '', quantity: 1, price: 0 }]);
      return;
    }

    const prop = proposals.find((p) => p._id === propId);
    if (!prop) return;

    if (prop.currency) {
      setCurrency(prop.currency as any);
    }

    const invoicedAmt = getInvoicedAmountForProposal(propId);
    const remaining = prop.totalAmount - invoicedAmt;

    if (prop.paymentTerms && prop.paymentTerms.length > 0) {
      setItems([
        {
          description: `Custom Invoice Part for ${prop.title}`,
          quantity: 1,
          price: remaining > 0 ? remaining : 0,
        },
      ]);
    } else {
      setItems([
        {
          description: `Remaining balance for ${prop.title}`,
          quantity: 1,
          price: remaining > 0 ? remaining : 0,
        },
      ]);
    }
  };

  const handleMilestoneChange = (indexVal: string) => {
    setSelectedMilestoneIndex(indexVal);
    const prop = proposals.find((p) => p._id === selectedProposalId);
    if (!prop) return;

    if (indexVal === 'custom' || indexVal === '') {
      const invoicedAmt = getInvoicedAmountForProposal(selectedProposalId);
      const remaining = prop.totalAmount - invoicedAmt;
      setItems([
        {
          description: `Remaining balance for ${prop.title}`,
          quantity: 1,
          price: remaining > 0 ? remaining : 0,
        },
      ]);
    } else {
      const idx = parseInt(indexVal, 10);
      const milestone = prop.paymentTerms?.[idx];
      if (milestone) {
        setItems([
          {
            description: `${milestone.milestone} (${milestone.percentage}% for ${prop.title})`,
            quantity: 1,
            price: milestone.amount,
          },
        ]);
      }
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: 'unpaid' | 'paid') => {
    setUpdatingInvoiceId(id);
    const newStatus = currentStatus === 'unpaid' ? 'paid' : 'unpaid';
    try {
      const res = await fetch(`/api/invoices/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      await fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingInvoiceId(null);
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

  const handleItemChange = (index: number, field: keyof InvoiceItem, value: any) => {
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

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId || !dueDate || items.length === 0) return;

    setSubmitting(true);
    const totalAmount = calculateTotal();

    try {
      const res = await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          proposalId: selectedProposalId || undefined,
          dueDate,
          items,
          totalAmount,
          currency,
        }),
      });

      if (!res.ok) throw new Error('Failed to create invoice');

      // Reset
      setClientId('');
      setSelectedProposalId('');
      setSelectedMilestoneIndex('');
      setDueDate('');
      setItems([{ description: '', quantity: 1, price: 0 }]);
      setCurrency('USD');
      setShowAddModal(false);
      await fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (amount: number, curr?: string) => {
    const c = curr || 'USD';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: c,
    }).format(amount);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <Receipt size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Billing & Invoices</h1>
            <p className="text-xs text-muted-foreground">Manage client billings, invoice history, and record paid items.</p>
          </div>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md shadow-primary/20 hover:opacity-90 transition-opacity"
        >
          <Plus size={16} />
          <span>Manual Invoice</span>
        </button>
      </div>

      {/* Invoices List */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="animate-spin text-primary" size={28} />
        </div>
      ) : invoices.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-16 text-center text-muted-foreground">
          No invoices logged yet. Converted leads automatically issue invoices here.
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-muted/40 border-b border-border text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  <th className="px-6 py-4">Invoice Number</th>
                  <th className="px-6 py-4">Client Company</th>
                  <th className="px-6 py-4">Total Amount</th>
                  <th className="px-6 py-4">Due Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {invoices.map((inv) => (
                  <tr key={inv._id} className="hover:bg-muted/10 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <Link href={`/invoices/${inv._id}`} className="font-bold text-foreground hover:text-primary transition-colors">
                          {inv.invoiceNumber}
                        </Link>
                        {inv.proposalId?.title && (
                          <span className="text-[10px] text-primary font-medium mt-0.5">
                            Prop: {inv.proposalId.title}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-foreground">{inv.clientId?.companyName || 'N/A'}</span>
                        <span className="text-xs text-muted-foreground">{inv.clientId?.contactName || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-foreground">
                      {formatCurrency(inv.totalAmount, inv.currency)}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs text-muted-foreground">
                        {new Date(inv.dueDate).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        {inv.status === 'paid' ? (
                          <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400">
                            <CheckCircle2 size={11} /> Paid
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                            <AlertCircle size={11} /> Unpaid
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/invoices/${inv._id}`}
                          className="p-2 rounded-lg border border-border text-muted-foreground hover:bg-primary/10 hover:border-primary/30 hover:text-primary transition-all"
                          title="Preview Invoice"
                        >
                          <Eye size={14} />
                        </Link>
                        <button
                          onClick={() => handleSendEmail(inv)}
                          disabled={sendingEmailId !== null}
                          className="p-2 rounded-lg border border-border text-muted-foreground hover:bg-secondary hover:text-foreground transition-all cursor-pointer disabled:opacity-50"
                          title="Send Invoice via Email"
                        >
                          {sendingEmailId === inv._id ? (
                            <Loader2 size={14} className="animate-spin text-primary" />
                          ) : emailSuccessId === inv._id ? (
                            <Check size={14} className="text-emerald-500 animate-pulse" />
                          ) : (
                            <Send size={14} />
                          )}
                        </button>
                        <button
                          onClick={() => handleToggleStatus(inv._id, inv.status)}
                          disabled={updatingInvoiceId === inv._id}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer ${
                            inv.status === 'paid'
                              ? 'border border-border text-muted-foreground hover:bg-secondary'
                              : 'bg-primary text-primary-foreground hover:opacity-90'
                          }`}
                        >
                          {updatingInvoiceId === inv._id ? (
                            <Loader2 size={12} className="animate-spin inline" />
                          ) : inv.status === 'paid' ? (
                            'Mark Unpaid'
                          ) : (
                            'Mark Paid'
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Manual Invoice Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border w-full max-w-2xl rounded-2xl shadow-xl overflow-hidden animate-zoom-in max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-border bg-muted/40 flex justify-between items-center shrink-0">
              <span className="font-bold text-foreground">Create Manual Invoice</span>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-muted-foreground hover:text-foreground text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="flex-1 overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Select Client Company</label>
                  <select
                    required
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="">-- Select Client --</option>
                    {clients.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.companyName} ({c.contactName})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Invoice Currency</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as 'USD' | 'LKR' | 'GBP' | 'AUD')}
                    className="w-full text-xs p-3 rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="LKR">LKR (Rs.)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="AUD">AUD (A$)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Invoice Due Date</label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-border bg-transparent text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              {/* Proposal & Milestone Section */}
              {clientId && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground">Associate with Proposal (Optional)</label>
                    <select
                      value={selectedProposalId}
                      onChange={(e) => handleProposalChange(e.target.value)}
                      className="w-full text-xs p-3 rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="">-- No Proposal (Direct Customer Invoice) --</option>
                      {proposals
                        .filter((p) => {
                          const pClientId = typeof p.clientId === 'object' ? p.clientId?._id : p.clientId;
                          const isSameClient = pClientId === clientId;
                          const isCompleted = p.status === 'completed';
                          const isInvoiced = getInvoicedAmountForProposal(p._id) >= p.totalAmount;
                          return isSameClient && isCompleted && !isInvoiced;
                        })
                        .map((p) => (
                          <option key={p._id} value={p._id}>
                            {p.title} ({formatCurrency(p.totalAmount, p.currency)})
                          </option>
                        ))}
                    </select>
                  </div>

                  {selectedProposalId && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground">Select Milestone / Part</label>
                      <select
                        value={selectedMilestoneIndex}
                        onChange={(e) => handleMilestoneChange(e.target.value)}
                        className="w-full text-xs p-3 rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        <option value="">-- Custom / Remaining Balance --</option>
                        {proposals
                          .find((p) => p._id === selectedProposalId)
                          ?.paymentTerms?.map((term, idx) => {
                            const isMilestoneInvoiced = invoices.some((inv) => {
                              const isSameProp =
                                inv.proposalId?._id === selectedProposalId ||
                                (inv.proposalId as any) === selectedProposalId;
                              const matchesDesc = inv.items.some((item) =>
                                item.description.includes(term.milestone)
                              );
                              return isSameProp && matchesDesc;
                            });
                            return (
                              <option key={idx} value={idx} disabled={isMilestoneInvoiced}>
                                {term.milestone} ({term.percentage}% - {formatCurrency(term.amount, proposals.find(p => p._id === selectedProposalId)?.currency)}){' '}
                                {isMilestoneInvoiced ? '(Already Invoiced)' : ''}
                              </option>
                            );
                          })}
                      </select>
                    </div>
                  )}
                </div>
              )}

              {/* Items Section */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-muted-foreground">Invoice Items</label>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider text-primary hover:underline"
                  >
                    <Plus size={12} /> Add Item
                  </button>
                </div>

                <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
                  {items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3 bg-muted/20 border border-border/40 p-3 rounded-xl">
                      <div className="flex-1 min-w-0">
                        <input
                          type="text"
                          required
                          value={item.description}
                          onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                          placeholder="Item description..."
                          className="w-full text-xs bg-transparent border-0 border-b border-border/60 pb-1 focus:outline-none focus:border-primary text-foreground"
                        />
                      </div>
                      <div className="w-16">
                        <input
                          type="number"
                          required
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                          placeholder="Qty"
                          className="w-full text-xs bg-transparent border-0 border-b border-border/60 pb-1 focus:outline-none focus:border-primary text-center text-foreground"
                        />
                      </div>
                      <div className="w-24">
                        <input
                          type="number"
                          required
                          min="0"
                          step="0.01"
                          value={item.price}
                          onChange={(e) => handleItemChange(idx, 'price', e.target.value)}
                          placeholder="Price"
                          className="w-full text-xs bg-transparent border-0 border-b border-border/60 pb-1 focus:outline-none focus:border-primary text-right text-foreground"
                        />
                      </div>
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          className="text-muted-foreground hover:text-rose-500 transition-colors shrink-0"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Total footer */}
              <div className="flex justify-between items-center border-t border-border pt-4 bg-muted/10 p-4 rounded-xl shrink-0">
                <div className="flex flex-col">
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Grand Total</span>
                  <span className="text-xl font-black text-foreground">{formatCurrency(calculateTotal(), currency)}</span>
                </div>
                <div className="flex gap-2">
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
                    {submitting ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      <Send size={12} />
                    )}
                    <span>Issue Invoice</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
