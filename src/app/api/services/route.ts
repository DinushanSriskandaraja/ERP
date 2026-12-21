import { getSupabaseAdmin } from '@/lib/db';
import { DEFAULT_PROJECT_SERVICES } from '@/lib/defaultServices';
import { mapProjectService } from '@/lib/mappers';

export async function GET(request: Request) {
  try {
    const supabase = getSupabaseAdmin();
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('activeOnly') === 'true';

    let query = supabase
      .from('project_services')
      .select('*')
      .order('created_at', { ascending: true });

    if (activeOnly) {
      query = query.eq('is_active', true);
    }

    const { data, error } = await query;
    if (error) throw error;

    // Auto-seed defaults if table is empty (e.g., fresh environment)
    if (!data || data.length === 0) {
      const seedRows = DEFAULT_PROJECT_SERVICES.map((svc) => ({
        slug: svc.slug,
        name: svc.name,
        category: svc.category,
        title: svc.title,
        details: svc.details,
        currency: svc.currency,
        tech_stack: svc.techStack,
        scope_of_work: svc.scopeOfWork,
        timeline: svc.timeline,
        items: svc.items,
        payment_terms: svc.paymentTerms,
        default_checklist: svc.defaultChecklist,
        is_active: true,
      }));

      const { data: seeded, error: seedErr } = await supabase
        .from('project_services')
        .upsert(seedRows, { onConflict: 'slug' })
        .select('*');

      if (seedErr) throw seedErr;
      return Response.json((seeded || []).map((row) => mapProjectService(row)));
    }

    return Response.json(data.map((row) => mapProjectService(row)));
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to fetch project services' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = getSupabaseAdmin();
    const body = await request.json();
    const {
      name,
      category,
      title,
      details,
      currency,
      techStack,
      scopeOfWork,
      timeline,
      items,
      paymentTerms,
      defaultChecklist,
      isActive,
    } = body;

    if (!name || !title) {
      return Response.json(
        { error: 'Service name and default proposal title are required' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('project_services')
      .insert({
        name: String(name).trim(),
        category: category || 'Web Development',
        title: String(title).trim(),
        details: details || '',
        currency: currency || 'LKR',
        tech_stack: Array.isArray(techStack) ? techStack : [],
        scope_of_work: Array.isArray(scopeOfWork) ? scopeOfWork : [],
        timeline: Array.isArray(timeline) ? timeline : [],
        items: Array.isArray(items) ? items : [],
        payment_terms: Array.isArray(paymentTerms) ? paymentTerms : [],
        default_checklist: Array.isArray(defaultChecklist) ? defaultChecklist : [],
        is_active: isActive !== false,
      })
      .select('*')
      .single();

    if (error) throw error;

    return Response.json(mapProjectService(data), { status: 201 });
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to create project service' },
      { status: 500 }
    );
  }
}
