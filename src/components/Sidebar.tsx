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
} from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; role: string; initials: string; permissions?: string[] } | null>(null);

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

  // Don't show sidebar on the public proposal share portal
  const isSharePortal = pathname?.startsWith('/proposals/share');
  if (isSharePortal) return null;

  const navigation = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard, perm: 'dashboard' },
    { name: 'Leads', href: '/leads', icon: Target, perm: 'leads' },
    { name: 'Clients', href: '/clients', icon: Handshake, perm: 'clients' },
    { name: 'Proposals', href: '/proposals', icon: FileText, perm: 'proposals' },
    { name: 'Invoices', href: '/invoices', icon: Receipt, perm: 'invoices' },
    { name: 'Accounts', href: '/accounts', icon: DollarSign, perm: 'accounts' },
    { name: 'Employees', href: '/employees', icon: UserCheck, perm: 'employees' },
    { name: 'Projects', href: '/projects', icon: FolderKanban, perm: 'projects' },
    { name: 'Company Profile', href: '/company-profile', icon: Building2, perm: 'employees' },
  ];

  const filteredNavigation = navigation.filter(item => {
    if (!user) return item.perm === 'dashboard'; // only show dashboard while loading user info
    return user.permissions ? user.permissions.includes(item.perm) : true;
  });

  return (
    <>
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between px-6 py-4 bg-card border-b border-border shadow-sm sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-black text-lg shadow-md shadow-primary/20">
            T
          </div>
          <span className="font-bold text-xl tracking-tight text-foreground">
            Tribetek<span className="text-primary font-light">ERP</span>
          </span>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-secondary text-secondary-foreground hover:opacity-90 transition-opacity"
            aria-label="Toggle Theme"
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-lg bg-secondary text-secondary-foreground"
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Desktop Sidebar & Mobile Drawer overlay */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-card border-r border-border flex flex-col justify-between transition-transform duration-300 md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* Logo Section */}
          <div className="h-20 flex items-center gap-3 px-6 border-b border-border">
            <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-black text-xl shadow-lg shadow-primary/20 animate-pulse">
              T
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-xl tracking-tight text-foreground">
                Tribetek<span className="text-primary font-medium">ERP</span>
              </span>
              <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">
                Enterprise Suite
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 px-4 py-6 space-y-1.5">
            {filteredNavigation.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== '/' && pathname?.startsWith(item.href));
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 group ${
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20 translate-x-1'
                      : 'text-muted-foreground hover:bg-secondary hover:text-secondary-foreground hover:translate-x-1'
                  }`}
                >
                  <Icon
                    size={18}
                    className={`transition-transform duration-200 group-hover:scale-110 ${
                      isActive ? 'text-primary-foreground' : 'text-primary'
                    }`}
                  />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer & Mode Toggler */}
        <div className="p-4 border-t border-border bg-muted/30">
          <div className="flex flex-col gap-3 bg-card border border-border p-3 rounded-xl shadow-inner">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs shrink-0">
                {user?.initials || 'U'}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-foreground leading-tight truncate">
                  {user?.name || 'Loading...'}
                </span>
                <span className="text-[10px] text-muted-foreground leading-none truncate">
                  {user?.role || 'User Account'}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-border/40 pt-2.5">
              <button
                onClick={toggleTheme}
                className="flex-1 flex justify-center p-2 rounded-lg bg-secondary text-secondary-foreground hover:scale-105 active:scale-95 transition-all shadow-sm cursor-pointer"
                title="Toggle Light/Dark Theme"
              >
                {theme === 'light' ? (
                  <Moon size={16} className="text-primary" />
                ) : (
                  <Sun size={16} className="text-primary" />
                )}
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 flex justify-center p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 transition-all hover:scale-105 active:scale-95 shadow-sm cursor-pointer"
                title="Log Out"
              >
                <LogOut size={16} />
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
