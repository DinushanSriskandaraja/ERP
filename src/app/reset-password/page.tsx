'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ShieldAlert, Mail, Lock, Loader2, ArrowLeft, KeyRound } from 'lucide-react';
import Link from 'next/link';

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Detect if there's a token parameter in URL (indicating Flow B: reset password)
  const token = searchParams?.get('token') || '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleRequestResetLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to request reset link');
      }

      setSuccessMsg(data.message || 'Check your inbox for a reset link.');
      setEmail('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || !confirmPassword) return;

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update password');
      }

      setSuccessMsg('Your password has been updated! Redirecting to login page...');
      setTimeout(() => {
        router.push('/login');
      }, 2500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Invalid or expired token');
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-card border border-border/80 rounded-3xl shadow-xl overflow-hidden p-8 relative group">
      {/* Background glow styling */}
      <div className="absolute -top-24 -left-24 w-48 h-48 rounded-full bg-primary/10 blur-3xl group-hover:bg-primary/15 transition-all duration-500" />

      <div className="relative space-y-6">
        {/* Back Link */}
        <Link
          href="/login"
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors font-semibold"
        >
          <ArrowLeft size={12} />
          <span>Back to Login</span>
        </Link>

        {/* Header */}
        <div className="text-center space-y-2.5">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
            <KeyRound size={26} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground">
              {token ? 'Reset Password' : 'Forgot Password'}
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              {token
                ? 'Enter your new corporate password below'
                : 'Request a secure email verification token to reset password'}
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

        {token ? (
          /* Flow B: Update Password */
          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
                New Password
              </label>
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

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
                Confirm Password
              </label>
              <div className="relative flex items-center">
                <Lock size={16} className="absolute left-4 text-muted-foreground shrink-0" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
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
                <span>Update Password</span>
              )}
            </button>
          </form>
        ) : (
          /* Flow A: Request Reset Link */
          <form onSubmit={handleRequestResetLink} className="space-y-4">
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

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-primary text-primary-foreground font-bold text-xs tracking-wider uppercase shadow-md shadow-primary/20 hover:opacity-95 active:scale-98 transition-all disabled:opacity-50"
            >
              {loading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <span>Request Reset Link</span>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4 bg-gradient-to-br from-primary/5 via-background to-primary/5">
      <Suspense fallback={
        <div className="flex items-center gap-2 text-muted-foreground text-xs font-semibold">
          <Loader2 className="animate-spin text-primary" size={16} /> Loading Password Portal...
        </div>
      }>
        <ResetPasswordContent />
      </Suspense>
    </div>
  );
}
