'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Handshake, Mail, Phone, Building2, MapPin, Calendar, Loader2 } from 'lucide-react';

interface Client {
  _id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  leadId?: {
    notes: string;
  };
  createdAt: string;
}

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchClients() {
      try {
        const res = await fetch('/api/clients');
        const data = await res.json();
        setClients(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Failed to load clients', err);
      } finally {
        setLoading(false);
      }
    }
    fetchClients();
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <div className="p-2 rounded-lg bg-primary/10 text-primary">
          <Handshake size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Active Clients</h1>
          <p className="text-xs text-muted-foreground">Directory of accounts promoted from successfully signed proposals.</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="animate-spin text-primary" size={28} />
        </div>
      ) : clients.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-16 text-center text-muted-foreground">
          No clients converted yet. Sign a proposal to automatically create client accounts.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clients.map((client) => (
            <Link href={`/clients/${client._id}`} key={client._id}>
              <div
                className="bg-card border border-border rounded-2xl p-6 shadow-xs relative overflow-hidden group hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer h-full"
              >
                <div className="flex items-center gap-3 pb-4 border-b border-border/60">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                    {client.companyName.charAt(0)}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-extrabold text-foreground truncate group-hover:text-primary transition-colors">
                      {client.companyName}
                    </span>
                    <span className="text-xs text-muted-foreground truncate">{client.contactName}</span>
                  </div>
                </div>

                <div className="py-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Mail size={13} className="text-primary shrink-0" />
                    <span className="truncate">{client.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Phone size={13} className="text-primary shrink-0" />
                    <span>{client.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <MapPin size={13} className="text-primary shrink-0" />
                    <span className="truncate">{client.address || 'No address logged'}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-border/60 flex justify-between items-center text-[10px] text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar size={11} />
                    <span>Won: {new Date(client.createdAt).toLocaleDateString()}</span>
                  </div>
                  <span className="font-bold text-[9px] uppercase tracking-wider text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 dark:text-emerald-400 px-2 py-0.5 rounded-full">
                    Partner
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
