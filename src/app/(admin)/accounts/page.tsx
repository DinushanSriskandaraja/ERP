'use client';

import React, { useEffect, useState } from 'react';
import { DollarSign, Plus, ArrowUpRight, ArrowDownLeft, Loader2, Calendar, ClipboardList } from 'lucide-react';

interface Transaction {
  _id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string;
  createdAt: string;
}

interface Summary {
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
}

export default function AccountsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<Summary>({ totalIncome: 0, totalExpense: 0, netProfit: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  // Form state
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const res = await fetch('/api/accounts');
      const data = await res.json();
      setTransactions(data.transactions || []);
      if (data.summary) {
        setSummary(data.summary);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !category || !description) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          amount,
          category,
          description,
          date: date || undefined,
        }),
      });

      if (!res.ok) throw new Error('Failed to record transaction');

      // Reset
      setAmount('');
      setCategory('');
      setDescription('');
      setDate('');
      setShowAddModal(false);
      await fetchAccounts();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredTransactions = transactions.filter((tx) => {
    if (filter === 'all') return true;
    return tx.type === filter;
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <DollarSign size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Accounts Ledger</h1>
            <p className="text-xs text-muted-foreground">Track manual expenses, corporate incomes, and automated billing records.</p>
          </div>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md shadow-primary/20 hover:opacity-90 transition-opacity"
        >
          <Plus size={16} />
          <span>Record Transaction</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Net Cash Card */}
        <div className="bg-card border border-border p-6 rounded-2xl shadow-xs">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Net balance</span>
          <h2 className="text-2xl font-black text-foreground mt-2">
            {formatCurrency(summary.netProfit)}
          </h2>
          <p className="text-[10px] text-muted-foreground mt-1">Total operational cash flow reserve</p>
        </div>

        {/* Total Income Card */}
        <div className="bg-card border border-border p-6 rounded-2xl shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Gross revenue</span>
            <h2 className="text-2xl font-black text-emerald-600 dark:text-emerald-500 mt-2">
              {formatCurrency(summary.totalIncome)}
            </h2>
            <p className="text-[10px] text-muted-foreground mt-1">Invoices and manual income logs</p>
          </div>
          <div className="h-10 w-10 bg-emerald-100 dark:bg-emerald-950/20 text-emerald-600 rounded-full flex items-center justify-center">
            <ArrowUpRight size={20} />
          </div>
        </div>

        {/* Total Expense Card */}
        <div className="bg-card border border-border p-6 rounded-2xl shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Outflows / Expenses</span>
            <h2 className="text-2xl font-black text-rose-600 dark:text-rose-500 mt-2">
              {formatCurrency(summary.totalExpense)}
            </h2>
            <p className="text-[10px] text-muted-foreground mt-1">Salaries, utilities, overheads</p>
          </div>
          <div className="h-10 w-10 bg-rose-100 dark:bg-rose-950/20 text-rose-600 rounded-full flex items-center justify-center">
            <ArrowDownLeft size={20} />
          </div>
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-border/60 pb-1 gap-4">
        {(['all', 'income', 'expense'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3 py-1.5 text-xs uppercase font-bold tracking-wider rounded-t-xl transition-all -mb-px ${
              filter === tab
                ? 'border-b-2 border-primary text-primary font-bold'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab} List
          </button>
        ))}
      </div>

      {/* Transactions Grid */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="animate-spin text-primary" size={28} />
        </div>
      ) : filteredTransactions.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-16 text-center text-muted-foreground">
          No ledger transactions match this filter category.
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-muted/40 border-b border-border text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  <th className="px-6 py-4">Transaction Details</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Transaction Date</th>
                  <th className="px-6 py-4 text-right">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {filteredTransactions.map((tx) => (
                  <tr key={tx._id} className="hover:bg-muted/10 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                            tx.type === 'income'
                              ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/20'
                              : 'bg-rose-100 text-rose-600 dark:bg-rose-950/20'
                          }`}
                        >
                          {tx.type === 'income' ? <ArrowUpRight size={14} /> : <ArrowDownLeft size={14} />}
                        </div>
                        <span className="font-bold text-foreground truncate max-w-xs">{tx.description}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase">
                      {tx.category}
                    </td>
                    <td className="px-6 py-4 text-xs text-muted-foreground">
                      {new Date(tx.date).toLocaleDateString()}
                    </td>
                    <td
                      className={`px-6 py-4 text-right font-black ${
                        tx.type === 'income'
                          ? 'text-emerald-600 dark:text-emerald-500'
                          : 'text-rose-600 dark:text-rose-500'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatCurrency(tx.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Log Transaction Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-zoom-in max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-border bg-muted/40 flex justify-between items-center shrink-0">
              <span className="font-bold text-foreground">Record Ledger Entry</span>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-muted-foreground hover:text-foreground text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddTransaction} className="p-6 space-y-4 overflow-y-auto flex-1">
              <div className="grid grid-cols-2 gap-2 bg-muted/50 p-1.5 rounded-xl border border-border">
                <button
                  type="button"
                  onClick={() => setType('income')}
                  className={`py-2 text-xs font-bold rounded-lg transition-all ${
                    type === 'income'
                      ? 'bg-card text-emerald-600 shadow-sm border border-border'
                      : 'text-muted-foreground'
                  }`}
                >
                  <ArrowUpRight size={12} className="inline mr-1" />
                  Revenue In
                </button>
                <button
                  type="button"
                  onClick={() => setType('expense')}
                  className={`py-2 text-xs font-bold rounded-lg transition-all ${
                    type === 'expense'
                      ? 'bg-card text-rose-600 shadow-sm border border-border'
                      : 'text-muted-foreground'
                  }`}
                >
                  <ArrowDownLeft size={12} className="inline mr-1" />
                  Expense Out
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Amount ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Log Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Category</label>
                <input
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g. Payroll, Software, Consulting"
                  className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Description</label>
                <textarea
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Details about the transaction..."
                  className="w-full text-xs p-3 rounded-xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary resize-none h-20 text-foreground"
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
                  disabled={submitting}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity"
                >
                  {submitting && <Loader2 size={12} className="animate-spin" />}
                  <span>Add Entry</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
