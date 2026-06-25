import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Employee from '@/models/Employee';
import { hashPassword } from '@/lib/crypto';
import { sendEmployeeWelcomeEmail } from '@/lib/mail';

export async function GET() {
  try {
    await connectToDatabase();
    const employees = await Employee.find({}).sort({ name: 1 }).lean();
    return NextResponse.json(employees);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch employees' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { name, email, role, status, permissions } = body;

    if (!name || !email || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Generate a temporary password (10 characters, alphanumeric)
    const tempPass = Math.random().toString(36).substring(2, 12);
    const hashedPassword = hashPassword(tempPass);

    const newEmployee = await Employee.create({
      name,
      email,
      role,
      status: status || 'active',
      password: hashedPassword,
      permissions: permissions || undefined,
    });

    // Send credentials via email (or logs fallback)
    await sendEmployeeWelcomeEmail(email, name, tempPass);

    return NextResponse.json(newEmployee, { status: 201 });
  } catch (error: any) {
    // Handle email duplicate key error
    if (error.code === 11000) {
      return NextResponse.json({ error: 'Employee with this email already exists' }, { status: 400 });
    }
    return NextResponse.json({ error: error.message || 'Failed to create employee' }, { status: 500 });
  }
}
