import { getSupabaseAdmin } from '@/lib/db';
import { hashPassword } from '@/lib/crypto';

export async function POST(request: Request) {
  try {
    const supabase = getSupabaseAdmin();
    const body = await request.json();
    const { token, password } = body;

    if (!token || !password) {
      return Response.json(
        { error: 'Missing reset token or new password' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return Response.json(
        { error: 'Password must be at least 6 characters long' },
        { status: 400 }
      );
    }

    const { data: employee, error } = await supabase
      .from('employees')
      .select('id')
      .eq('reset_password_token', token)
      .gt('reset_password_expires', new Date().toISOString())
      .maybeSingle();

    if (error) throw error;

    if (!employee) {
      return Response.json(
        { error: 'Password reset link is invalid or has expired' },
        { status: 400 }
      );
    }

    const { error: updateError } = await supabase
      .from('employees')
      .update({
        password: hashPassword(password),
        reset_password_token: null,
        reset_password_expires: null,
      })
      .eq('id', employee.id);

    if (updateError) throw updateError;

    return Response.json({
      success: true,
      message: 'Your password has been reset successfully. You can now log in.',
    });
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Reset password failed' },
      { status: 500 }
    );
  }
}
