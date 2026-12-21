import { getSupabaseAdmin } from '@/lib/db';
import { mapProjectService } from '@/lib/mappers';

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const supabase = getSupabaseAdmin();
    const { id } = await params;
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

    const updates: Record<string, any> = {};
    if (name !== undefined) updates.name = String(name).trim();
    if (category !== undefined) updates.category = category;
    if (title !== undefined) updates.title = String(title).trim();
    if (details !== undefined) updates.details = details;
    if (currency !== undefined) updates.currency = currency;
    if (techStack !== undefined) updates.tech_stack = techStack;
    if (scopeOfWork !== undefined) updates.scope_of_work = scopeOfWork;
    if (timeline !== undefined) updates.timeline = timeline;
    if (items !== undefined) updates.items = items;
    if (paymentTerms !== undefined) updates.payment_terms = paymentTerms;
    if (defaultChecklist !== undefined) updates.default_checklist = defaultChecklist;
    if (isActive !== undefined) updates.is_active = Boolean(isActive);

    const { data, error } = await supabase
      .from('project_services')
      .update(updates)
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return Response.json({ error: 'Service not found' }, { status: 404 });
    }

    return Response.json(mapProjectService(data));
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to update project service' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const supabase = getSupabaseAdmin();
    const { id } = await params;

    const { data, error } = await supabase
      .from('project_services')
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return Response.json({ error: 'Service not found' }, { status: 404 });
    }

    return Response.json({ message: 'Service deleted successfully' });
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to delete project service' },
      { status: 500 }
    );
  }
}
