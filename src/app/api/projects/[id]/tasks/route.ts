import { getSupabaseAdmin } from '@/lib/db';
import { mapTask } from '@/lib/mappers';

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const supabase = getSupabaseAdmin();
    const { id } = await params;

    const { data, error } = await supabase
      .from('tasks')
      .select('*, assignee:employees(*)')
      .eq('project_id', id)
      .order('created_at', { ascending: true });

    if (error) throw error;

    return Response.json((data || []).map((row) => mapTask(row)));
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to fetch tasks' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const supabase = getSupabaseAdmin();
    const { id } = await params;
    const body = await request.json();
    const { title, description, assigneeId, dueDate, subtasks } = body;

    if (!title) {
      return Response.json({ error: 'Title is required' }, { status: 400 });
    }

    const { data: newTask, error } = await supabase
      .from('tasks')
      .insert({
        project_id: id,
        title,
        description: description || '',
        status: 'todo',
        assignee_id: assigneeId || null,
        due_date: dueDate ? new Date(dueDate).toISOString() : null,
        subtasks: subtasks || [],
      })
      .select('*, assignee:employees(*)')
      .single();

    if (error) throw error;

    return Response.json(mapTask(newTask), { status: 201 });
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to create task' },
      { status: 500 }
    );
  }
}
