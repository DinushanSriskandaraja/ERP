import ClientProposalPortal from './ClientProposalPortal';

type PageProps = {
  params: Promise<{ token: string }>;
};

export default async function ProposalSharePage({ params }: PageProps) {
  const { token } = await params;
  return <ClientProposalPortal token={token} />;
}
