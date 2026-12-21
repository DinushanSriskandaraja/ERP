'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  Target,
  FolderKanban,
  Receipt,
  ArrowUpRight,
  Plus,
  DollarSign,
  ListChecks,
  Package,
} from 'lucide-react';
import { getLeadStageMeta, normalizeLeadStatus } from '@/lib/leadStatuses';

interface SummaryData {
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
}

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState<string>('');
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
  const [recentLeads, setRecentLeads] = useState<any[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [sessionRes, leadsRes, projectsRes, invoicesRes, accountsRes] =
          await Promise.all([
            fetch('/api/auth/session'),
            fetch('/api/leads'),
            fetch('/api/projects'),
            fetch('/api/invoices'),
            fetch('/api/accounts'),
          ]);

        if (sessionRes.ok) {
          const sessionData = await sessionRes.json();
          if (sessionData?.user?.name) {
            setUserName(sessionData.user.name.split(' ')[0]);
          }
        }

        const leads = leadsRes.ok ? await leadsRes.json() : [];
        const projects = projectsRes.ok ? await projectsRes.json() : [];
        const invoices = invoicesRes.ok ? await invoicesRes.json() : [];
        const accounts = accountsRes.ok ? await accountsRes.json() : {};

        if (Array.isArray(leads)) {
          setLeadsCount(leads.length);
          setConvertedLeads(
            leads.filter((l: any) => normalizeLeadStatus(l.status) === 'sale_win')
              .length
          );
          setRecentLeads(leads.slice(0, 5));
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
          setRecentTransactions(accounts.transactions.slice(0, 5));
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

  const leadConversionRate =
    leadsCount > 0 ? Math.round((convertedLeads / leadsCount) * 100) : 0;
  const profitMargin =
    accountsSummary.totalIncome > 0
      ? Math.round((accountsSummary.netProfit / accountsSummary.totalIncome) * 100)
      : 0;

  if (loading) {
    return (
      <div className="flex flex-col gap-6 animate-pulse">
        <div className="h-12 w-72 bg-border/60 rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-card border border-border rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 bg-card border border-border rounded-2xl" />
          <div className="h-80 bg-card border border-border rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Executive Overview
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {userName ? `Welcome back, ${userName}. ` : ''}
            Financial, CRM pipeline, and delivery status across Tribetek.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-card text-foreground font-semibold text-xs sm:text-sm hover:bg-secondary transition-colors"
          >
            <Package size={15} className="text-primary" />
            <span>Services</span>
          </Link>
          <Link
            href="/checklists"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-card text-foreground font-semibold text-xs sm:text-sm hover:bg-secondary transition-colors"
          >
            <ListChecks size={15} className="text-primary" />
            <span>Checklists</span>
          </Link>
          <Link
            href="/proposals"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-card text-foreground font-semibold text-xs sm:text-sm hover:bg-secondary transition-colors"
          >
            <span>Create Proposal</span>
          </Link>
          <Link
            href="/leads"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-semibold text-xs sm:text-sm hover:opacity-90 transition-opacity"
          >
            <Plus size={16} />
            <span>Add Lead</span>
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Link
          href="/accounts"
          className="bg-card border border-border rounded-2xl p-5 hover:border-primary/60 transition-colors flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              Net Profit
            </span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <DollarSign size={16} />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold tracking-tight text-foreground tabular-nums">
              {formatCurrency(accountsSummary.netProfit)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 mt-3 text-xs tabular-nums">
            <span className="inline-flex items-center text-emerald-600 dark:text-emerald-400 font-semibold">
              <TrendingUp size={13} className="mr-1" />
              {profitMargin}% margin
            </span>
            <span className="text-muted-foreground">on income</span>
          </div>
        </Link>

        <Link
          href="/leads"
          className="bg-card border border-border rounded-2xl p-5 hover:border-primary/60 transition-colors flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              Leads Pipeline
            </span>
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <Target size={16} />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-3 tabular-nums">
            <span className="text-2xl font-extrabold tracking-tight text-foreground">
              {leadsCount}
            </span>
            <span className="text-xs text-muted-foreground">total leads</span>
          </div>
          <div className="flex items-center gap-2 mt-3 text-xs tabular-nums">
            <div className="w-full bg-secondary rounded-full h-1.5 overflow-hidden flex">
              <div
                className="bg-primary h-1.5 rounded-full transition-all"
                style={{ width: `${leadConversionRate}%` }}
              />
            </div>
            <span className="font-semibold text-primary shrink-0">
              {leadConversionRate}% won
            </span>
          </div>
        </Link>

        <Link
          href="/projects"
          className="bg-card border border-border rounded-2xl p-5 hover:border-primary/60 transition-colors flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              Active Projects
            </span>
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <FolderKanban size={16} />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-3 tabular-nums">
            <span className="text-2xl font-extrabold tracking-tight text-foreground">
              {projectsCount}
            </span>
            <span className="text-xs text-muted-foreground">projects</span>
          </div>
          <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
            <span>View delivery boards</span>
            <ArrowUpRight
              size={14}
              className="text-muted-foreground group-hover:text-primary transition-colors"
            />
          </div>
        </Link>

        <Link
          href="/invoices"
          className="bg-card border border-border rounded-2xl p-5 hover:border-primary/60 transition-colors flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              Outstanding Invoices
            </span>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Receipt size={16} />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold tracking-tight text-foreground tabular-nums">
              {formatCurrency(outstandingInvoices)}
            </span>
          </div>
          <div className="flex items-center justify-between mt-3 text-xs font-medium text-amber-700 dark:text-amber-400 tabular-nums">
            <span>{invoicesCount} pending payment</span>
            <ArrowUpRight size={14} />
          </div>
        </Link>
      </div>

      {/* Main Split Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent CRM Leads */}
        <section className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center justify-between border-b border-border pb-4 mb-3">
            <div className="flex items-center gap-2">
              <Target className="text-primary" size={18} />
              <h2 className="font-bold text-base text-foreground">
                Recent CRM Activity
              </h2>
            </div>
            <Link
              href="/leads"
              className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-0.5"
            >
              Open Pipeline <ArrowUpRight size={13} />
            </Link>
          </div>

          {recentLeads.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground text-sm">
              No leads registered yet. Click &quot;Add Lead&quot; to begin.
            </div>
          ) : (
            <div className="divide-y divide-border/70">
              {recentLeads.map((lead: any) => (
                <Link
                  key={lead._id}
                  href={`/leads/${lead._id}`}
                  className="py-3 flex items-center justify-between group hover:bg-muted/40 -mx-2 px-2 rounded-xl transition-colors"
                >
                  <div className="flex flex-col min-w-0 pr-3">
                    <span className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors truncate">
                      {lead.name}
                    </span>
                    <span className="text-xs text-muted-foreground truncate">
                      {lead.company}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-muted-foreground hidden sm:inline tabular-nums">
                      {new Date(lead.createdAt).toLocaleDateString()}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        getLeadStageMeta(lead.status).badgeClass
                      }`}
                    >
                      {getLeadStageMeta(lead.status).label}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Recent Financial Transactions */}
        <section className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center justify-between border-b border-border pb-4 mb-3">
            <div className="flex items-center gap-2">
              <DollarSign className="text-primary" size={18} />
              <h2 className="font-bold text-base text-foreground">
                Recent Accounts Ledger
              </h2>
            </div>
            <Link
              href="/accounts"
              className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-0.5"
            >
              Open Ledger <ArrowUpRight size={13} />
            </Link>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground text-sm">
              No financial logs recorded yet. Once invoices are paid, ledger entries auto-populate.
            </div>
          ) : (
            <div className="divide-y divide-border/70">
              {recentTransactions.map((tx: any) => (
                <div
                  key={tx._id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex flex-col min-w-0">
                    <span className="font-semibold text-sm text-foreground truncate">
                      {tx.description}
                    </span>
                    <span className="text-xs text-muted-foreground truncate">
                      {tx.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 shrink-0 tabular-nums">
                    <span className="text-xs text-muted-foreground hidden sm:inline">
                      {new Date(tx.date).toLocaleDateString()}
                    </span>
                    <span
                      className={`font-bold text-sm ${
                        tx.type === 'income'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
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
        </section>
      </div>
    </div>
  );
}
