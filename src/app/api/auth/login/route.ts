import { getSupabaseAdmin } from '@/lib/db';
import { DEFAULT_PERMISSIONS } from '@/lib/mappers';
import { comparePassword } from '@/lib/crypto';
import { signSession } from '@/lib/session';

export async function POST(request: Request) {
  try {
    const supabase = getSupabaseAdmin();
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return Response.json(
        { error: 'Please enter both email and password' },
        { status: 400 }
      );
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const escapedEmail = normalizedEmail.replace(/[%_\\]/g, '\\$&');

    const { data: employee, error } = await supabase
      .from('employees')
      .select('*')
      .ilike('email', escapedEmail)
      .maybeSingle();

    if (error) throw error;

    if (!employee) {
      return Response.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    if (employee.status !== 'active') {
      return Response.json(
        { error: 'This account has been deactivated' },
        { status: 403 }
      );
    }

    const isMatch = employee.password
      ? comparePassword(password, employee.password)
      : false;

    if (!isMatch) {
      return Response.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    const expiresAt = Date.now() + 24 * 60 * 60 * 1000;
    const sessionToken = await signSession({
      userId: employee.id,
      name: employee.name,
      email: employee.email,
      role: employee.role,
      permissions: employee.permissions || DEFAULT_PERMISSIONS,
      exp: expiresAt,
    });

    const response = Response.json({
      success: true,
      user: {
        name: employee.name,
        email: employee.email,
        role: employee.role,
      },
    });

    response.headers.set(
      'Set-Cookie',
      `auth-token=${sessionToken}; HttpOnly; ${
        process.env.NODE_ENV === 'production' ? 'Secure;' : ''
      } SameSite=Lax; Path=/; Expires=${new Date(expiresAt).toUTCString()}`
    );

    return response;
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Login failed' },
      { status: 500 }
    );
  }
}
