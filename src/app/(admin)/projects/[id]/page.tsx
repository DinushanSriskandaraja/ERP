import ProjectWorkspace from './ProjectWorkspace';

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProjectDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <ProjectWorkspace projectId={id} />;
}
