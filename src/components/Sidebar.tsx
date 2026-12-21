'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from './DarkModeProvider';
import {
  LayoutDashboard,
  Target,
  Handshake,
  FileText,
  Receipt,
  DollarSign,
  UserCheck,
  FolderKanban,
  Sun,
  Moon,
  Menu,
  X,
  LogOut,
  Building2,
  Package,
  ListChecks,
} from 'lucide-react';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  perm: string;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<{
    name: string;
    role: string;
    initials: string;
    permissions?: string[];
  } | null>(null);

  useEffect(() => {
    fetchSession();
  }, []);

  const fetchSession = async () => {
    try {
      const res = await fetch('/api/auth/session');
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
        }
      }
    } catch (err) {
      console.error('Failed to load session:', err);
    }
  };

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        router.push('/login');
        router.refresh();
      }
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const isSharePortal = pathname?.startsWith('/proposals/share');
  if (isSharePortal) return null;

  const navGroups: NavGroup[] = [
    {
      label: 'Overview',
      items: [
        { name: 'Dashboard', href: '/', icon: LayoutDashboard, perm: 'dashboard' },
      ],
    },
    {
      label: 'CRM & Sales',
      items: [
        { name: 'Leads Pipeline', href: '/leads', icon: Target, perm: 'leads' },
        { name: 'Clients', href: '/clients', icon: Handshake, perm: 'clients' },
        { name: 'Proposals', href: '/proposals', icon: FileText, perm: 'proposals' },
        { name: 'Projects & Services', href: '/services', icon: Package, perm: 'proposals' },
      ],
    },
    {
      label: 'Delivery',
      items: [
        { name: 'Projects', href: '/projects', icon: FolderKanban, perm: 'projects' },
        { name: 'Project Checklists', href: '/checklists', icon: ListChecks, perm: 'projects' },
      ],
    },
    {
      label: 'Finance & Admin',
      items: [
        { name: 'Invoices', href: '/invoices', icon: Receipt, perm: 'invoices' },
        { name: 'Accounts Ledger', href: '/accounts', icon: DollarSign, perm: 'accounts' },
        { name: 'Employees', href: '/employees', icon: UserCheck, perm: 'employees' },
        { name: 'Company Profile', href: '/company-profile', icon: Building2, perm: 'employees' },
      ],
    },
  ];

  const isVisible = (perm: string) => {
    if (!user) return perm === 'dashboard';
    return user.permissions ? user.permissions.includes(perm) : true;
  };

  return (
    <>
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between px-4 py-3.5 bg-card border-b border-border sticky top-0 z-30">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-black text-base">
            T
          </div>
          <span className="font-bold text-lg tracking-tight text-foreground">
            Tribetek<span className="text-primary font-medium">ERP</span>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-border bg-card text-foreground hover:bg-secondary transition-colors cursor-pointer"
            aria-label="Toggle Theme"
          >
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle navigation"
            className="p-2 rounded-lg border border-border bg-card text-foreground hover:bg-secondary transition-colors cursor-pointer"
          >
            {isOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* Desktop Sidebar & Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-card border-r border-border flex flex-col justify-between transition-transform duration-200 md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* Brand Header */}
          <div className="h-16 flex items-center gap-3 px-5 border-b border-border shrink-0">
            <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-black text-lg shrink-0">
              T
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-lg tracking-tight text-foreground leading-none">
                Tribetek<span className="text-primary font-semibold">ERP</span>
              </span>
              <span className="text-[10px] text-muted-foreground font-medium mt-1">
                Operations & CRM
              </span>
            </div>
          </div>

          {/* Grouped Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-5">
            {navGroups.map((group) => {
              const visibleItems = group.items.filter((item) => isVisible(item.perm));
              if (visibleItems.length === 0) return null;

              return (
                <div key={group.label} className="space-y-1">
                  <div className="px-3 pb-1 text-[11px] font-semibold text-muted-foreground/80">
                    {group.label}
                  </div>
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                      pathname === item.href ||
                      (item.href !== '/' && pathname?.startsWith(item.href));

                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-xl font-medium text-[13px] transition-colors duration-150 ${
                          isActive
                            ? 'bg-primary text-primary-foreground font-semibold'
                            : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                        }`}
                      >
                        <Icon
                          size={16}
                          className={
                            isActive ? 'text-primary-foreground' : 'text-muted-foreground'
                          }
                        />
                        <span className="truncate">{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Account Footer */}
        <div className="p-3 border-t border-border bg-muted/30">
          <div className="flex flex-col gap-2.5 bg-card border border-border p-3 rounded-xl">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center shrink-0">
                {user?.initials || 'U'}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-foreground leading-tight truncate">
                  {user?.name || 'Loading...'}
                </span>
                <span className="text-[11px] text-muted-foreground leading-tight truncate">
                  {user?.role || 'Account'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 border-t border-border pt-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-secondary hover:bg-secondary/80 text-secondary-foreground text-[11px] font-semibold transition-colors cursor-pointer"
                title="Toggle Light/Dark Theme"
              >
                {theme === 'light' ? (
                  <>
                    <Moon size={13} />
                    <span>Dark</span>
                  </>
                ) : (
                  <>
                    <Sun size={13} />
                    <span>Light</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-[11px] font-semibold transition-colors cursor-pointer"
                title="Log Out"
              >
                <LogOut size={13} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer backdrop */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-30 md:hidden"
        />
      )}
    </>
  );
}
