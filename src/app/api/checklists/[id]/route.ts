import { getSupabaseAdmin } from '@/lib/db';
import { mapProposalChecklist } from '@/lib/mappers';

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const supabase = getSupabaseAdmin();
    const { id } = await params;
    const body = await request.json();
    const { items, title } = body;

    const updates: Record<string, any> = {};
    if (title !== undefined) updates.title = String(title).trim();
    if (Array.isArray(items)) {
      updates.items = items;
      const allCompleted =
        items.length > 0 && items.every((item: any) => Boolean(item.completed));
      updates.status = allCompleted ? 'completed' : 'in_progress';
    }

    const { data, error } = await supabase
      .from('proposal_checklists')
      .update(updates)
      .eq('id', id)
      .select('*, proposal:proposals(*), client:clients(*)')
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return Response.json({ error: 'Checklist not found' }, { status: 404 });
    }

    return Response.json(mapProposalChecklist(data));
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to update checklist' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const supabase = getSupabaseAdmin();
    const { id } = await params;

    const { data, error } = await supabase
      .from('proposal_checklists')
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return Response.json({ error: 'Checklist not found' }, { status: 404 });
    }

    return Response.json({ message: 'Checklist deleted successfully' });
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to delete checklist' },
      { status: 500 }
    );
  }
}
