import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Project from '@/models/Project';

export async function GET() {
  try {
    await connectToDatabase();
    const projects = await Project.find({})
      .populate('clientId')
      .populate('employees')
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json(projects);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch projects' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { name, clientId, proposalId, description, startDate, endDate, status, employees } = body;

    if (!name || !clientId || !startDate || !endDate) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const newProject = await Project.create({
      name,
      clientId,
      proposalId: proposalId || undefined,
      description: description || '',
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      status: status || 'planning',
      employees: employees || [],
    });

    // Auto-generate default tasks if initialized from a proposal
    if (proposalId) {
      try {
        const Proposal = (await import('@/models/Proposal')).default;
        const Task = (await import('@/models/Task')).default;
        const proposal = await Proposal.findById(proposalId);
        if (proposal) {
          // 1. Create milestone phase tasks
          if (proposal.timeline && proposal.timeline.length > 0) {
            for (const phase of proposal.timeline) {
              await Task.create({
                projectId: newProject._id,
                title: `Milestone Phase: ${phase.phase}`,
                description: `Schedule duration: ${phase.duration}. Phase task initialized automatically from proposal.`,
                status: 'todo',
              });
            }
          }
          // 2. Create scope deliverables tasks
          if (proposal.scopeOfWork && proposal.scopeOfWork.length > 0) {
            for (const scope of proposal.scopeOfWork) {
              await Task.create({
                projectId: newProject._id,
                title: scope,
                description: `Deliverable requirement initialized automatically from proposal.`,
                status: 'todo',
              });
            }
          }
        }
      } catch (innerError) {
        console.error('Failed to create default tasks from proposal', innerError);
      }
    }

    return NextResponse.json(newProject, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to create project' }, { status: 500 });
  }
}
