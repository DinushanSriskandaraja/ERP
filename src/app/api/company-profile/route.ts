import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/db';
import { mapCompanyProfile } from '@/lib/mappers';

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();

    const { data: existing, error: fetchError } = await supabase
      .from('company_profiles')
      .select('*')
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (fetchError) throw fetchError;

    if (existing) {
      return NextResponse.json(mapCompanyProfile(existing));
    }

    const { data: created, error: createError } = await supabase
      .from('company_profiles')
      .insert({ company_name: 'Your Company Name' })
      .select('*')
      .single();

    if (createError) throw createError;

    return NextResponse.json(mapCompanyProfile(created));
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fetch company profile' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const supabase = getSupabaseAdmin();
    const body = await request.json();
    const { companyName, email, phone, website, address, taxNumber, lastInvoiceNumber } = body;

    const { data: existing, error: fetchError } = await supabase
      .from('company_profiles')
      .select('*')
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (fetchError) throw fetchError;

    if (existing) {
      const updates: Record<string, any> = {};
      if (companyName) updates.company_name = companyName;
      if (email !== undefined) updates.email = email;
      if (phone !== undefined) updates.phone = phone;
      if (website !== undefined) updates.website = website;
      if (address !== undefined) updates.address = address;
      if (taxNumber !== undefined) updates.tax_number = taxNumber;
      if (lastInvoiceNumber !== undefined) updates.last_invoice_number = lastInvoiceNumber;

      const { data: updated, error: updateError } = await supabase
        .from('company_profiles')
        .update(updates)
        .eq('id', existing.id)
        .select('*')
        .single();

      if (updateError) throw updateError;
      return NextResponse.json(mapCompanyProfile(updated));
    }

    const { data: created, error: createError } = await supabase
      .from('company_profiles')
      .insert({
        company_name: companyName || 'Your Company Name',
        email: email ?? null,
        phone: phone ?? null,
        website: website ?? null,
        address: address ?? null,
        tax_number: taxNumber ?? null,
        last_invoice_number: lastInvoiceNumber ?? null,
      })
      .select('*')
      .single();

    if (createError) throw createError;
    return NextResponse.json(mapCompanyProfile(created));
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to update company profile' },
      { status: 500 }
    );
  }
}
