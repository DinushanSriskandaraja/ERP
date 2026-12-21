import { getSupabaseAdmin } from '@/lib/db';
import { buildChecklistForProposal } from '@/lib/defaultServices';
import { mapProposalChecklist } from '@/lib/mappers';

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();

    // Ensure every signed/completed proposal has a checklist record
    const { data: signedProposals } = await supabase
      .from('proposals')
      .select('id, title, client_id, service_id, scope_of_work, timeline, project_checklist')
      .eq('status', 'completed');

    if (signedProposals && signedProposals.length > 0) {
      const { data: existingChecklists } = await supabase
        .from('proposal_checklists')
        .select('proposal_id');

      const existingIds = new Set(
        (existingChecklists || []).map((c: any) => c.proposal_id)
      );

      const missing = signedProposals.filter((p: any) => !existingIds.has(p.id));

      for (const prop of missing) {
        let templateChecklist = Array.isArray(prop.project_checklist) && prop.project_checklist.length > 0
          ? prop.project_checklist
          : null;

        if (!templateChecklist && prop.service_id) {
          const { data: svc } = await supabase
            .from('project_services')
            .select('default_checklist')
            .eq('id', prop.service_id)
            .maybeSingle();
          if (svc && Array.isArray(svc.default_checklist) && svc.default_checklist.length > 0) {
            templateChecklist = svc.default_checklist;
          }
        }

        const items = buildChecklistForProposal(
          {
            scopeOfWork: prop.scope_of_work || [],
            timeline: prop.timeline || [],
          },
          templateChecklist
        );

        await supabase.from('proposal_checklists').upsert(
          {
            proposal_id: prop.id,
            client_id: prop.client_id || null,
            service_id: prop.service_id || null,
            title: prop.title,
            items,
            status: 'in_progress',
          },
          { onConflict: 'proposal_id' }
        );
      }
    }

    const { data, error } = await supabase
      .from('proposal_checklists')
      .select('*, proposal:proposals(*), client:clients(*)')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return Response.json((data || []).map((row) => mapProposalChecklist(row)));
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to fetch proposal checklists' },
      { status: 500 }
    );
  }
}
