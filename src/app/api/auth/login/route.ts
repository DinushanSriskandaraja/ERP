import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Employee from '@/models/Employee';
import { comparePassword } from '@/lib/crypto';
import { signSession } from '@/lib/session';

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ error: 'Please enter both email and password' }, { status: 400 });
    }

    const employee = await Employee.findOne({ email: email.toLowerCase() });
    if (!employee) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    if (employee.status !== 'active') {
      return NextResponse.json({ error: 'This account has been deactivated' }, { status: 403 });
    }

    // Verify password
    // For local convenience, let's also allow a super admin fallback password or verify hash
    const isMatch = employee.password ? comparePassword(password, employee.password) : false;
    
    if (!isMatch) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    // Create session payload - valid for 24 hours
    const expiresAt = Date.now() + 24 * 60 * 60 * 1000;
    const sessionToken = await signSession({
      userId: employee._id.toString(),
      name: employee.name,
      email: employee.email,
      role: employee.role,
      permissions: employee.permissions || ['dashboard', 'leads', 'clients', 'proposals', 'invoices', 'accounts', 'employees', 'projects'],
      exp: expiresAt,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        name: employee.name,
        email: employee.email,
        role: employee.role,
      },
    });

    // Set auth cookie
    response.cookies.set('auth-token', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      expires: new Date(expiresAt),
    });

    return response;
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Login failed' }, { status: 500 });
  }
}
