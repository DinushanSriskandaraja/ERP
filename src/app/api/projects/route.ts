import { getSupabaseAdmin } from '@/lib/db';
import { mapProject } from '@/lib/mappers';

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('projects')
      .select('*, client:clients(*), project_employees(employee:employees(*))')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return Response.json((data || []).map((row) => mapProject(row)));
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to fetch projects' },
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
      clientId,
      proposalId,
      description,
      startDate,
      endDate,
      status,
      employees,
    } = body;

    if (!name || !clientId || !startDate || !endDate) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const { data: createdProject, error: createError } = await supabase
      .from('projects')
      .insert({
        name,
        client_id: clientId,
        proposal_id: proposalId || null,
        description: description || '',
        start_date: new Date(startDate).toISOString(),
        end_date: new Date(endDate).toISOString(),
        status: status || 'planning',
      })
      .select('*')
      .single();

    if (createError) throw createError;

    if (Array.isArray(employees) && employees.length > 0) {
      const junctionRows = employees.map((empId: string) => ({
        project_id: createdProject.id,
        employee_id: empId,
      }));
      const { error: junctionErr } = await supabase
        .from('project_employees')
        .insert(junctionRows);
      if (junctionErr) {
        console.error('Failed to assign employees to project:', junctionErr);
      }
    }

    if (proposalId) {
      try {
        const { data: proposal } = await supabase
          .from('proposals')
          .select('timeline, scope_of_work')
          .eq('id', proposalId)
          .maybeSingle();

        if (proposal) {
          const defaultTasks: Record<string, any>[] = [];

          if (Array.isArray(proposal.timeline) && proposal.timeline.length > 0) {
            for (const phase of proposal.timeline) {
              defaultTasks.push({
                project_id: createdProject.id,
                title: `Milestone Phase: ${phase.phase}`,
                description: `Schedule duration: ${phase.duration}. Phase task initialized automatically from proposal.`,
                status: 'todo',
                subtasks: [],
              });
            }
          }

          if (
            Array.isArray(proposal.scope_of_work) &&
            proposal.scope_of_work.length > 0
          ) {
            for (const scope of proposal.scope_of_work) {
              defaultTasks.push({
                project_id: createdProject.id,
                title: scope,
                description:
                  'Deliverable requirement initialized automatically from proposal.',
                status: 'todo',
                subtasks: [],
              });
            }
          }

          if (defaultTasks.length > 0) {
            await supabase.from('tasks').insert(defaultTasks);
          }
        }
      } catch (innerError) {
        console.error('Failed to create default tasks from proposal', innerError);
      }
    }

    const { data: hydratedProject, error: fetchError } = await supabase
      .from('projects')
      .select('*, client:clients(*), project_employees(employee:employees(*))')
      .eq('id', createdProject.id)
      .single();

    if (fetchError) throw fetchError;

    return Response.json(mapProject(hydratedProject), { status: 201 });
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to create project' },
      { status: 500 }
    );
  }
}
