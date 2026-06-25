'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  TrendingDown,
  Target,
  FolderKanban,
  Receipt,
  ArrowUpRight,
  Plus,
  Users,
} from 'lucide-react';

interface SummaryData {
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
}

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [leadsCount, setLeadsCount] = useState(0);
  const [convertedLeads, setConvertedLeads] = useState(0);
  const [projectsCount, setProjectsCount] = useState(0);
  const [invoicesCount, setInvoicesCount] = useState(0);
  const [outstandingInvoices, setOutstandingInvoices] = useState(0);
  const [accountsSummary, setAccountsSummary] = useState<SummaryData>({
    totalIncome: 0,
    totalExpense: 0,
    netProfit: 0,
  });
  const [recentLeads, setRecentLeads] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [leadsRes, projectsRes, invoicesRes, accountsRes] = await Promise.all([
          fetch('/api/leads'),
          fetch('/api/projects'),
          fetch('/api/invoices'),
          fetch('/api/accounts'),
        ]);

        const leads = leadsRes.ok ? await leadsRes.json() : [];
        const projects = projectsRes.ok ? await projectsRes.json() : [];
        const invoices = invoicesRes.ok ? await invoicesRes.json() : [];
        const accounts = accountsRes.ok ? await accountsRes.json() : {};

        if (Array.isArray(leads)) {
          setLeadsCount(leads.length);
          setConvertedLeads(leads.filter((l: any) => l.status === 'converted').length);
          setRecentLeads(leads.slice(0, 5) as any);
        }

        if (Array.isArray(projects)) {
          setProjectsCount(projects.length);
        }

        if (Array.isArray(invoices)) {
          setInvoicesCount(invoices.filter((i: any) => i.status === 'unpaid').length);
          const outstanding = invoices
            .filter((i: any) => i.status === 'unpaid')
            .reduce((sum: number, i: any) => sum + i.totalAmount, 0);
          setOutstandingInvoices(outstanding);
        }

        if (accounts && accounts.summary) {
          setAccountsSummary(accounts.summary);
        }
        if (accounts && Array.isArray(accounts.transactions)) {
          setRecentTransactions(accounts.transactions.slice(0, 5) as any);
        }
      } catch (error) {
        console.error('Failed to load dashboard metrics', error);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboardData();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const leadConversionRate = leadsCount > 0 ? Math.round((convertedLeads / leadsCount) * 100) : 0;

  if (loading) {
    return (
      <div className="flex flex-col gap-6 animate-pulse">
        <div className="h-10 w-48 bg-border rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-card border border-border rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="h-80 bg-card border border-border rounded-2xl" />
          <div className="h-80 bg-card border border-border rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
            Executive <span className="text-primary font-bold">Dashboard</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Welcome back, John! Here is the latest financial and operational overview for Tribetek.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/leads"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md shadow-primary/20 hover:opacity-90 transition-opacity"
          >
            <Plus size={16} />
            <span>Add Lead</span>
          </Link>
          <Link
            href="/proposals"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-card text-foreground font-semibold text-sm hover:bg-secondary transition-colors"
          >
            <span>Create Proposal</span>
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Profit Card */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="absolute right-0 top-0 h-24 w-24 bg-primary/5 rounded-full -mr-8 -mt-8 transition-transform group-hover:scale-110" />
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Net Profit</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold tracking-tight text-foreground">
              {formatCurrency(accountsSummary.netProfit)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 mt-3 text-xs">
            <span className="flex items-center text-emerald-600 dark:text-emerald-500 font-medium">
              <TrendingUp size={14} className="mr-0.5" />
              {accountsSummary.totalIncome > 0
                ? Math.round((accountsSummary.netProfit / accountsSummary.totalIncome) * 100)
                : 0}
              % margin
            </span>
            <span className="text-muted-foreground">overall</span>
          </div>
        </div>

        {/* CRM Leads Card */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="absolute right-0 top-0 h-24 w-24 bg-primary/5 rounded-full -mr-8 -mt-8 transition-transform group-hover:scale-110" />
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Leads Pipeline</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold tracking-tight text-foreground">{leadsCount}</span>
            <span className="text-xs text-muted-foreground">leads logged</span>
          </div>
          <div className="flex items-center gap-1.5 mt-3 text-xs">
            <div className="w-full bg-secondary rounded-full h-1.5 overflow-hidden flex">
              <div
                className="bg-primary h-1.5 rounded-full"
                style={{ width: `${leadConversionRate}%` }}
              />
            </div>
            <span className="font-semibold text-primary shrink-0">{leadConversionRate}% won</span>
          </div>
        </div>

        {/* Active Projects Card */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="absolute right-0 top-0 h-24 w-24 bg-primary/5 rounded-full -mr-8 -mt-8 transition-transform group-hover:scale-110" />
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Active Projects</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold tracking-tight text-foreground">{projectsCount}</span>
            <span className="text-xs text-muted-foreground">projects</span>
          </div>
          <div className="flex items-center gap-1.5 mt-4 text-xs text-muted-foreground">
            <FolderKanban size={14} className="text-primary" />
            <span>Operational milestones track</span>
          </div>
        </div>

        {/* Pending Invoices Card */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="absolute right-0 top-0 h-24 w-24 bg-primary/5 rounded-full -mr-8 -mt-8 transition-transform group-hover:scale-110" />
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Outstanding Invoices</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold tracking-tight text-foreground">
              {formatCurrency(outstandingInvoices)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 mt-3 text-xs text-amber-600 dark:text-amber-500 font-medium">
            <Receipt size={14} />
            <span>{invoicesCount} invoices pending payment</span>
          </div>
        </div>
      </div>

      {/* Main Dashboard Layout splits */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent CRM Leads */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-border pb-4 mb-4">
            <div className="flex items-center gap-2">
              <Target className="text-primary" size={18} />
              <h2 className="font-bold text-lg text-foreground">Recent CRM Activity</h2>
            </div>
            <Link
              href="/leads"
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-0.5"
            >
              Manage leads <ArrowUpRight size={12} />
            </Link>
          </div>

          {recentLeads.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground text-sm">
              No leads registered yet. Click &quot;Add Lead&quot; to begin.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {recentLeads.map((lead: any) => (
                <div key={lead._id} className="py-3 flex items-center justify-between group">
                  <div className="flex flex-col">
                    <span className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors">
                      {lead.name}
                    </span>
                    <span className="text-xs text-muted-foreground">{lead.company}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground hidden sm:inline">
                      {new Date(lead.createdAt).toLocaleDateString()}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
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
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Financial Transactions */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-border pb-4 mb-4">
            <div className="flex items-center gap-2">
              <Users className="text-primary" size={18} />
              <h2 className="font-bold text-lg text-foreground">Recent Accounts Ledger</h2>
            </div>
            <Link
              href="/accounts"
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-0.5"
            >
              Open Ledger <ArrowUpRight size={12} />
            </Link>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground text-sm">
              No financial logs recorded yet. Once invoices are paid, ledger entries auto-populate.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {recentTransactions.map((tx: any) => (
                <div key={tx._id} className="py-3 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-semibold text-sm text-foreground">{tx.description}</span>
                    <span className="text-xs text-muted-foreground">{tx.category}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-muted-foreground hidden sm:inline">
                      {new Date(tx.date).toLocaleDateString()}
                    </span>
                    <span
                      className={`font-bold text-sm flex items-center gap-0.5 ${
                        tx.type === 'income'
                          ? 'text-emerald-600 dark:text-emerald-500'
                          : 'text-rose-600 dark:text-rose-500'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatCurrency(tx.amount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
