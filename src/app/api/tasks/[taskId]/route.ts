import { getSupabaseAdmin } from '@/lib/db';
import { mapTask } from '@/lib/mappers';

type RouteParams = {
  params: Promise<{ taskId: string }>;
};

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const supabase = getSupabaseAdmin();
    const { taskId } = await params;
    const body = await request.json();

    const { title, description, status, assigneeId, dueDate, subtasks } = body;

    const { data: existing, error: fetchError } = await supabase
      .from('tasks')
      .select('id')
      .eq('id', taskId)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (!existing) {
      return Response.json({ error: 'Task not found' }, { status: 404 });
    }

    const updates: Record<string, any> = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (status !== undefined) updates.status = status;
    if (assigneeId !== undefined) updates.assignee_id = assigneeId || null;
    if (dueDate !== undefined) {
      updates.due_date = dueDate ? new Date(dueDate).toISOString() : null;
    }
    if (subtasks !== undefined) updates.subtasks = subtasks;

    const { data: updated, error: updateError } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', taskId)
      .select('*, assignee:employees(*)')
      .single();

    if (updateError) throw updateError;

    return Response.json(mapTask(updated));
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to update task' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const supabase = getSupabaseAdmin();
    const { taskId } = await params;

    const { data: deletedTask, error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId)
      .select('id')
      .maybeSingle();

    if (error) throw error;
    if (!deletedTask) {
      return Response.json({ error: 'Task not found' }, { status: 404 });
    }

    return Response.json({ message: 'Task deleted successfully' });
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to delete task' },
      { status: 500 }
    );
  }
}
