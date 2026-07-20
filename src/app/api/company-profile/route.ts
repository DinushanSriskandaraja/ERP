import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import CompanyProfile from '@/models/CompanyProfile';

export async function GET() {
  try {
    await connectToDatabase();

    // Find the single profile document
    let profile = await CompanyProfile.findOne({});
    if (!profile) {
      // Create default profile if none exists
      profile = await CompanyProfile.create({ 
        companyName: "Your Company Name",
        name: "Your Company Name" // Provide name temporarily for cached schemas
      } as any);
    }

    return NextResponse.json(profile);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch company profile' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { companyName, email, phone, website, address, taxNumber, lastInvoiceNumber } = body;

    let profile = await CompanyProfile.findOne({});
    if (profile) {
      profile.companyName = companyName || profile.companyName;
      profile.email = email || profile.email;
      profile.phone = phone || profile.phone;
      profile.website = website || profile.website;
      profile.address = address || profile.address;
      profile.taxNumber = taxNumber !== undefined ? taxNumber : profile.taxNumber;
      profile.lastInvoiceNumber = lastInvoiceNumber !== undefined ? lastInvoiceNumber : profile.lastInvoiceNumber;
      await profile.save();
    } else {
      profile = await CompanyProfile.create({
        companyName: companyName || "Your Company Name",
        name: companyName || "Your Company Name", // Fallback for cached schema
        email,
        phone,
        website,
        address,
        taxNumber,
        lastInvoiceNumber,
      } as any);
    }

    return NextResponse.json(profile);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update company profile' }, { status: 500 });
  }
}
