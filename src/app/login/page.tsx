'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ShieldCheck, Mail, Lock, Loader2, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';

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
    <div className="w-full max-w-md bg-card border border-border rounded-3xl shadow-lg overflow-hidden p-8 relative">
      <div className="space-y-6">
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
          <div className="flex items-center gap-2 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 text-xs font-semibold border border-rose-200 dark:border-rose-800/60">
            <AlertCircle size={15} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-semibold border border-emerald-200 dark:border-emerald-800/60">
            <CheckCircle2 size={15} className="shrink-0" />
            <span>{successMsg}</span>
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
