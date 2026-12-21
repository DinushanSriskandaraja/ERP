import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/db';
import { DEFAULT_PERMISSIONS } from '@/lib/mappers';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth-token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'No active session' }, { status: 401 });
    }

    const session = await verifySession(token);
    if (!session) {
      return NextResponse.json(
        { error: 'Session expired or invalid' },
        { status: 401 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data: employee, error } = await supabase
      .from('employees')
      .select('id, name, email, role, status, permissions')
      .eq('id', session.userId)
      .maybeSingle();

    if (error || !employee || employee.status !== 'active') {
      const response = NextResponse.json(
        { error: 'Account has been deactivated' },
        { status: 401 }
      );
      response.cookies.set('auth-token', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        expires: new Date(0),
      });
      return response;
    }

    const initials = employee.name
      ? employee.name
          .split(' ')
          .map((n: string) => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2)
      : 'U';

    return NextResponse.json({
      user: {
        id: employee.id,
        name: employee.name,
        email: employee.email,
        role: employee.role,
        permissions: employee.permissions || DEFAULT_PERMISSIONS,
        initials,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fetch session' },
      { status: 500 }
    );
  }
}
