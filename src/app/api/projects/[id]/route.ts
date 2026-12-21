import { getSupabaseAdmin } from '@/lib/db';
import { mapProject } from '@/lib/mappers';

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const supabase = getSupabaseAdmin();
    const { id } = await params;

    const { data: project, error } = await supabase
      .from('projects')
      .select('*, client:clients(*), project_employees(employee:employees(*))')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    if (!project) {
      return Response.json({ error: 'Project not found' }, { status: 404 });
    }

    return Response.json(mapProject(project));
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to fetch project' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const supabase = getSupabaseAdmin();
    const { id } = await params;
    const body = await request.json();
    const {
      name,
      clientId,
      description,
      startDate,
      endDate,
      status,
      employees,
    } = body;

    const { data: existing, error: fetchErr } = await supabase
      .from('projects')
      .select('id')
      .eq('id', id)
      .maybeSingle();

    if (fetchErr) throw fetchErr;
    if (!existing) {
      return Response.json({ error: 'Project not found' }, { status: 404 });
    }

    const updates: Record<string, any> = {};
    if (name !== undefined) updates.name = name;
    if (clientId !== undefined) updates.client_id = clientId;
    if (description !== undefined) updates.description = description;
    if (startDate !== undefined) updates.start_date = new Date(startDate).toISOString();
    if (endDate !== undefined) updates.end_date = new Date(endDate).toISOString();
    if (status !== undefined) updates.status = status;

    if (Object.keys(updates).length > 0) {
      const { error: updateErr } = await supabase
        .from('projects')
        .update(updates)
        .eq('id', id);
      if (updateErr) throw updateErr;
    }

    if (employees !== undefined && Array.isArray(employees)) {
      await supabase.from('project_employees').delete().eq('project_id', id);

      if (employees.length > 0) {
        const junctionRows = employees.map((emp: any) => ({
          project_id: id,
          employee_id: typeof emp === 'object' ? emp._id || emp.id : emp,
        }));
        const { error: insertErr } = await supabase
          .from('project_employees')
          .insert(junctionRows);
        if (insertErr) throw insertErr;
      }
    }

    const { data: hydrated, error: reloadErr } = await supabase
      .from('projects')
      .select('*, client:clients(*), project_employees(employee:employees(*))')
      .eq('id', id)
      .single();

    if (reloadErr) throw reloadErr;

    return Response.json(mapProject(hydrated));
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to update project' },
      { status: 500 }
    );
  }
}
