import { getSupabaseAdmin } from '@/lib/db';
import { DEFAULT_PERMISSIONS, mapEmployee } from '@/lib/mappers';
import { hashPassword } from '@/lib/crypto';
import { sendEmployeeWelcomeEmail } from '@/lib/mail';

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;

    return Response.json((data || []).map((row) => mapEmployee(row, false)));
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to fetch employees' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = getSupabaseAdmin();
    const body = await request.json();
    const { name, email, role, status, permissions } = body;

    if (!name || !email || !role) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const tempPass = Math.random().toString(36).substring(2, 12);
    const hashedPassword = hashPassword(tempPass);

    const { data, error } = await supabase
      .from('employees')
      .insert({
        name,
        email: normalizedEmail,
        role,
        status: status || 'active',
        password: hashedPassword,
        permissions: Array.isArray(permissions) ? permissions : DEFAULT_PERMISSIONS,
      })
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        return Response.json(
          { error: 'Employee with this email already exists' },
          { status: 400 }
        );
      }
      throw error;
    }

    await sendEmployeeWelcomeEmail(normalizedEmail, name, tempPass);

    return Response.json(mapEmployee(data, false), { status: 201 });
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to create employee' },
      { status: 500 }
    );
  }
}
