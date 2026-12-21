import { getSupabaseAdmin } from '@/lib/db';
import { mapEmployee } from '@/lib/mappers';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = getSupabaseAdmin();
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status || !['active', 'inactive'].includes(status)) {
      return Response.json({ error: 'Invalid status value' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('employees')
      .update({ status })
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return Response.json({ error: 'Employee not found' }, { status: 404 });
    }

    return Response.json(mapEmployee(data, false));
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to update employee status' },
      { status: 500 }
    );
  }
}
