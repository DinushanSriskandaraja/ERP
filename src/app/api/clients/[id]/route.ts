import { connectToDatabase } from '@/lib/db';
import Client from '@/models/Client';

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, { params }: RouteParams) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const client = await Client.findById(id).lean();
    if (!client) {
      return Response.json({ error: 'Client not found' }, { status: 404 });
    }
    return Response.json(client);
  } catch (error: any) {
    return Response.json({ error: error.message || 'Failed to fetch client' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const body = await request.json();
    const { companyName, contactName, email, phone, address, links } = body;

    const client = await Client.findById(id);
    if (!client) {
      return Response.json({ error: 'Client not found' }, { status: 404 });
    }

    if (companyName) client.companyName = companyName;
    if (contactName) client.contactName = contactName;
    if (email) client.email = email;
    if (phone) client.phone = phone;
    if (address !== undefined) client.address = address;
    if (links !== undefined) {
      if (Array.isArray(links) && links.length > 5) {
        return Response.json({ error: 'A maximum of 5 links are allowed' }, { status: 400 });
      }
      client.links = links;
    }

    await client.save();
    return Response.json(client);
  } catch (error: any) {
    return Response.json({ error: error.message || 'Failed to update client' }, { status: 500 });
  }
}
