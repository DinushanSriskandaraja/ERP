'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, Download, Send, CheckCircle2, AlertCircle, Loader2, Printer, 
  Building2, MapPin, Mail, Phone, Receipt
} from 'lucide-react';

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
    address?: string;
    email?: string;
    phone?: string;
  };
  issueDate: string;
  dueDate: string;
  items: InvoiceItem[];
  totalAmount: number;
  status: 'unpaid' | 'paid';
  paymentDate?: string;
  createdAt: string;
  companyProfile?: any;
  currency?: string;
}

export default function InvoicePreviewPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchInvoice = async () => {
    try {
      const res = await fetch(`/api/invoices/${id}`);
      if (!res.ok) throw new Error('Invoice not found');
      const data = await res.json();
      setInvoice(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchInvoice();
    }
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  const handleSendEmail = async () => {
    if (!invoice) return;
    setSendingEmail(true);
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

      setEmailSent(true);
      setTimeout(() => setEmailSent(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to send invoice email');
    } finally {
      setSendingEmail(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!invoice) return;
    setUpdatingStatus(true);
    const newStatus = invoice.status === 'unpaid' ? 'paid' : 'unpaid';
    try {
      const res = await fetch(`/api/invoices/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      await fetchInvoice();
    } catch (err) {
      console.error(err);
      alert('Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const formatCurrency = (amount: number, curr?: string) => {
    const c = curr || 'USD';
    if (c === 'LKR') {
      return `Rs. ${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} LKR`;
    }
    if (c === 'GBP') {
      return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(amount);
    }
    if (c === 'AUD') {
      return new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(amount);
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60vh] print:hidden">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="text-center py-20 print:hidden">
        <h2 className="text-xl font-bold">Invoice not found</h2>
        <button onClick={() => router.back()} className="text-primary hover:underline mt-4">
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto pb-20 animate-fade-in print:p-0 print:m-0 print:max-w-none">
      
      {/* Top Action Bar (Hidden when printing) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 print:hidden">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => router.back()}
            className="p-2 rounded-xl hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Invoice Preview</h1>
            <p className="text-xs text-muted-foreground">Review, print, or send invoice to the client.</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleStatus}
            disabled={updatingStatus}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm transition-colors border ${
              invoice.status === 'paid' 
                ? 'bg-card text-foreground border-border hover:bg-secondary' 
                : 'bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900'
            }`}
          >
            {updatingStatus ? <Loader2 size={16} className="animate-spin" /> : 
             invoice.status === 'paid' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
            {invoice.status === 'paid' ? 'Mark Unpaid' : 'Mark Paid'}
          </button>
          
          <button
            onClick={handleSendEmail}
            disabled={sendingEmail || emailSent}
            className="flex items-center gap-2 px-4 py-2 bg-card text-foreground border border-border rounded-xl hover:bg-secondary font-semibold text-sm transition-colors"
          >
            {sendingEmail ? <Loader2 size={16} className="animate-spin" /> : 
             emailSent ? <CheckCircle2 size={16} className="text-emerald-500" /> : <Send size={16} />}
            {emailSent ? 'Sent!' : 'Send Email'}
          </button>
          
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl hover:opacity-90 font-semibold text-sm transition-opacity shadow-md shadow-primary/20"
          >
            <Printer size={16} /> Print / PDF
          </button>
        </div>
      </div>

      {/* Invoice Document (A4 Style) */}
      <div className="bg-card sm:border sm:border-border sm:rounded-3xl p-8 sm:p-12 lg:p-16 shadow-xl shadow-black/5 dark:shadow-black/20 relative overflow-hidden print:shadow-none print:border-none print:rounded-none print:p-0">
        
        {/* Background Accents (Only visible on screen, minimal on print) */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-bl-full -z-10 print:hidden" />
        
        {/* Status Watermark */}
        {invoice.status === 'paid' && (
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-[-25deg] text-[100px] sm:text-[150px] font-black uppercase text-emerald-500/10 dark:text-emerald-500/5 pointer-events-none z-0 print:text-emerald-500/20">
            PAID
          </div>
        )}

        <div className="relative z-10">
          {/* Header Section */}
          <div className="flex flex-col md:flex-row justify-between items-start gap-8 border-b border-border/60 pb-10">
            {/* Our Company Info */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-14 h-14 flex items-center justify-center">
                  <img src="/logo.png" alt="Company Logo" className="w-full h-full object-contain" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-foreground tracking-tight">{invoice.companyProfile?.companyName || 'Company Name'}</h2>
                  {invoice.companyProfile?.taxNumber && (
                    <p className="text-xs text-muted-foreground font-medium tracking-widest">REG NO: {invoice.companyProfile.taxNumber}</p>
                  )}
                </div>
              </div>
              <div className="space-y-1 text-sm text-muted-foreground">
                <p>{invoice.companyProfile?.address || 'Address not provided'}</p>
                <p>{invoice.companyProfile?.email || 'Email not provided'}</p>
                <p>{invoice.companyProfile?.phone || 'Phone not provided'}</p>
                {invoice.companyProfile?.website && <p>{invoice.companyProfile.website}</p>}
              </div>
            </div>

            {/* Invoice Meta */}
            <div className="md:text-right">
              <h1 className="text-4xl sm:text-5xl font-black text-foreground uppercase tracking-tight mb-2">Invoice</h1>
              <div className="inline-block bg-secondary px-4 py-1.5 rounded-lg mb-6">
                <span className="text-sm font-bold text-foreground">#{invoice.invoiceNumber}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                <span className="text-muted-foreground font-semibold">Issue Date:</span>
                <span className="text-foreground font-medium">{formatDate(invoice.issueDate)}</span>
                
                <span className="text-muted-foreground font-semibold">Due Date:</span>
                <span className="text-foreground font-medium">{formatDate(invoice.dueDate)}</span>
                
                {invoice.paymentDate && (
                  <>
                    <span className="text-muted-foreground font-semibold">Date Paid:</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">{formatDate(invoice.paymentDate)}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Billing Info */}
          <div className="py-10 grid grid-cols-1 md:grid-cols-2 gap-10">
            <div>
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-2">
                <Building2 size={14} className="text-primary" /> Billed To
              </h3>
              <div className="p-5 rounded-2xl bg-secondary/30 border border-border/50">
                <h4 className="text-lg font-bold text-foreground mb-1">{invoice.clientId.companyName}</h4>
                <p className="text-sm font-medium text-muted-foreground mb-3">{invoice.clientId.contactName}</p>
                
                <div className="space-y-2 text-sm text-muted-foreground">
                  {invoice.clientId.address && (
                    <p className="flex items-start gap-2">
                      <MapPin size={16} className="shrink-0 text-muted-foreground/60" />
                      <span>{invoice.clientId.address}</span>
                    </p>
                  )}
                  {invoice.clientId.email && (
                    <p className="flex items-center gap-2">
                      <Mail size={16} className="shrink-0 text-muted-foreground/60" />
                      <span>{invoice.clientId.email}</span>
                    </p>
                  )}
                  {invoice.clientId.phone && (
                    <p className="flex items-center gap-2">
                      <Phone size={16} className="shrink-0 text-muted-foreground/60" />
                      <span>{invoice.clientId.phone}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>
            
            {/* Amount Due Card */}
            <div className="flex flex-col justify-end items-start md:items-end">
              <div className={`p-6 rounded-2xl border w-full md:w-3/4 text-center md:text-right ${
                invoice.status === 'paid' 
                  ? 'bg-emerald-50 border-emerald-100 dark:bg-emerald-950/20 dark:border-emerald-900/50' 
                  : 'bg-primary/5 border-primary/10'
              }`}>
                <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
                  {invoice.status === 'paid' ? 'Amount Paid' : 'Amount Due'}
                </h3>
                <div className={`text-4xl font-black ${invoice.status === 'paid' ? 'text-emerald-600 dark:text-emerald-400' : 'text-primary'}`}>
                  {formatCurrency(invoice.totalAmount, invoice.currency)}
                </div>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="py-6 overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b-2 border-foreground/10 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  <th className="py-4 pr-4">Description</th>
                  <th className="py-4 px-4 text-center">Qty</th>
                  <th className="py-4 px-4 text-right">Price</th>
                  <th className="py-4 pl-4 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {invoice.items.map((item, idx) => (
                  <tr key={idx} className="text-sm">
                    <td className="py-5 pr-4 font-medium text-foreground">{item.description}</td>
                    <td className="py-5 px-4 text-center text-muted-foreground">{item.quantity}</td>
                    <td className="py-5 px-4 text-right text-muted-foreground">{formatCurrency(item.price, invoice.currency)}</td>
                    <td className="py-5 pl-4 text-right font-bold text-foreground">{formatCurrency(item.quantity * item.price, invoice.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals Section */}
          <div className="flex justify-end pt-6">
            <div className="w-full md:w-1/2 lg:w-1/3 space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="font-semibold text-muted-foreground">Subtotal</span>
                <span className="font-medium text-foreground">{formatCurrency(invoice.totalAmount, invoice.currency)}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="font-semibold text-muted-foreground">Tax (0%)</span>
                <span className="font-medium text-foreground">$0.00</span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t-2 border-foreground/10">
                <span className="font-black text-foreground uppercase tracking-wider">Total</span>
                <span className="text-xl font-black text-foreground">{formatCurrency(invoice.totalAmount, invoice.currency)}</span>
              </div>
            </div>
          </div>

          {/* Footer Notes */}
          <div className="mt-20 pt-8 border-t border-border/60 text-center sm:text-left text-xs text-muted-foreground font-medium">
            <p className="mb-1">Please make checks payable to <span className="font-bold text-foreground">{invoice.companyProfile?.companyName || 'Company Name'}</span>.</p>
            <p>Payment is due within {Math.max(0, Math.ceil((new Date(invoice.dueDate).getTime() - new Date(invoice.issueDate).getTime()) / (1000 * 3600 * 24)))} days. Thank you for your business!</p>
          </div>
        </div>
      </div>
    </div>
  );
}
