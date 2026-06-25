'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ShieldCheck, Mail, Lock, Loader2, ArrowRight } from 'lucide-react';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Read message or next redirect from query parameters
  const redirectPath = searchParams?.get('next') || '/';
  const queryMessage = searchParams?.get('msg') || '';

  useEffect(() => {
    if (queryMessage) {
      setErrorMsg(queryMessage);
    }
  }, [queryMessage]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to authenticate');
      }

      setSuccessMsg('Authentication successful! Redirecting...');
      setTimeout(() => {
        router.push(redirectPath);
        router.refresh();
      }, 1000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Incorrect credentials');
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-card border border-border/80 rounded-3xl shadow-xl overflow-hidden p-8 relative group">
      {/* Background orange highlight glow */}
      <div className="absolute -top-24 -left-24 w-48 h-48 rounded-full bg-primary/10 blur-3xl group-hover:bg-primary/15 transition-all duration-500" />
      <div className="absolute -bottom-24 -right-24 w-48 h-48 rounded-full bg-primary/5 blur-3xl group-hover:bg-primary/10 transition-all duration-500" />

      <div className="relative space-y-6">
        {/* Header */}
        <div className="text-center space-y-2.5">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
            <ShieldCheck size={26} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground">
              Welcome to Tribetek<span className="text-primary font-medium">ERP</span>
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Sign in with your corporate credentials to access the suite
            </p>
          </div>
        </div>

        {/* Messages */}
        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-rose-100 dark:bg-rose-950/30 text-rose-800 dark:text-rose-400 text-xs font-semibold border border-rose-200/50 dark:border-rose-950/50 animate-shake">
            ⚠️ {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="p-3.5 rounded-2xl bg-emerald-100 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-400 text-xs font-semibold border border-emerald-200/50 dark:border-emerald-950/50">
            ✓ {successMsg}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
              Corporate Email
            </label>
            <div className="relative flex items-center">
              <Mail size={16} className="absolute left-4 text-muted-foreground shrink-0" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@tribetek.com"
                className="w-full text-xs pl-11 pr-4 py-3.5 rounded-2xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
                Password
              </label>
              <a
                href="/reset-password"
                className="text-[11px] font-bold text-primary hover:underline"
              >
                Forgot Password?
              </a>
            </div>
            <div className="relative flex items-center">
              <Lock size={16} className="absolute left-4 text-muted-foreground shrink-0" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full text-xs pl-11 pr-4 py-3.5 rounded-2xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-4 flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-primary text-primary-foreground font-bold text-xs tracking-wider uppercase shadow-md shadow-primary/20 hover:opacity-95 active:scale-98 transition-all disabled:opacity-50"
          >
            {loading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <>
                <span>Sign In to ERP</span>
                <ArrowRight size={14} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4 bg-gradient-to-br from-primary/5 via-background to-primary/5">
      <Suspense fallback={
        <div className="flex items-center gap-2 text-muted-foreground text-xs font-semibold">
          <Loader2 className="animate-spin text-primary" size={16} /> Loading Login Portal...
        </div>
      }>
        <LoginContent />
      </Suspense>
    </div>
  );
}
