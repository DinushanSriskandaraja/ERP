'use client';

import React, { useEffect, useState } from 'react';
import { Building2, Save, Mail, Phone, Globe, MapPin, Receipt, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function CompanyProfilePage() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Form states
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [address, setAddress] = useState('');
  const [taxNumber, setTaxNumber] = useState('');
  const [lastInvoiceNumber, setLastInvoiceNumber] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/company-profile');
      if (!res.ok) {
        throw new Error('Failed to load profile');
      }
      const data = await res.json();
      setCompanyName(data.companyName || '');
      setEmail(data.email || '');
      setPhone(data.phone || '');
      setWebsite(data.website || '');
      setAddress(data.address || '');
      setTaxNumber(data.taxNumber || '');
      setLastInvoiceNumber(data.lastInvoiceNumber || '');
    } catch (err: any) {
      setErrorMsg(err.message || 'Something went wrong while loading profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res = await fetch('/api/company-profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName,
          email,
          phone,
          website,
          address,
          taxNumber,
          lastInvoiceNumber,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to update company settings.');
      }

      setSuccessMsg('Company profile settings saved successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update settings.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <div className="p-2 rounded-lg bg-primary/10 text-primary">
          <Building2 size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Company Profile</h1>
          <p className="text-xs text-muted-foreground">Manage your dynamic organization details used in PDF proposals, contracts, and invoices.</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="animate-spin text-primary" size={28} />
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl shadow-xs overflow-hidden">
          {/* Form Header info */}
          <div className="p-6 border-b border-border/60 bg-muted/20">
            <span className="font-bold text-foreground block">Global Profile Details</span>
            <span className="text-xs text-muted-foreground">These properties are dynamically fetched when client contracts and billing PDFs are prepared.</span>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Alerts */}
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Company Name */}
              <div className="space-y-1.5 col-span-2">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Company name</label>
                <div className="relative flex items-center">
                  <Building2 size={16} className="absolute left-4 text-muted-foreground" />
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Tribetek Solutions"
                    className="w-full text-xs pl-11 pr-4 py-3.5 rounded-2xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                  />
                </div>
              </div>

              {/* Email Address */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Contact Email</label>
                <div className="relative flex items-center">
                  <Mail size={16} className="absolute left-4 text-muted-foreground" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="info@tribetek.com"
                    className="w-full text-xs pl-11 pr-4 py-3.5 rounded-2xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Contact Phone</label>
                <div className="relative flex items-center">
                  <Phone size={16} className="absolute left-4 text-muted-foreground" />
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+94 77 123 4567"
                    className="w-full text-xs pl-11 pr-4 py-3.5 rounded-2xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                  />
                </div>
              </div>

              {/* Website */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Website URL</label>
                <div className="relative flex items-center">
                  <Globe size={16} className="absolute left-4 text-muted-foreground" />
                  <input
                    type="text"
                    required
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="www.tribetek.com"
                    className="w-full text-xs pl-11 pr-4 py-3.5 rounded-2xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                  />
                </div>
              </div>

              {/* Business Registration / Tax Number */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Reg / Tax Number</label>
                <div className="relative flex items-center">
                  <Receipt size={16} className="absolute left-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={taxNumber}
                    onChange={(e) => setTaxNumber(e.target.value)}
                    placeholder="PV-123456"
                    className="w-full text-xs pl-11 pr-4 py-3.5 rounded-2xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                  />
                </div>
              </div>

              {/* Last Invoice Number */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Last Invoice Number</label>
                <div className="relative flex items-center">
                  <Receipt size={16} className="absolute left-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={lastInvoiceNumber}
                    onChange={(e) => setLastInvoiceNumber(e.target.value)}
                    placeholder="e.g. INV-00100"
                    className="w-full text-xs pl-11 pr-4 py-3.5 rounded-2xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                  />
                </div>
              </div>

              {/* Physical Address */}
              <div className="space-y-1.5 col-span-2">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Physical Address</label>
                <div className="relative flex items-start">
                  <MapPin size={16} className="absolute left-4 top-4 text-muted-foreground" />
                  <textarea
                    required
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="123 Enterprise Way, Colombo, Sri Lanka"
                    className="w-full text-xs pl-11 pr-4 py-3.5 rounded-2xl border border-border bg-transparent focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Form Footer Action */}
            <div className="flex justify-end pt-4 border-t border-border/60">
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-xs uppercase tracking-wider shadow-md shadow-primary/20 hover:opacity-90 active:scale-98 transition-all disabled:opacity-50 cursor-pointer"
              >
                {submitting ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Save size={14} />
                )}
                <span>Save Profile settings</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
