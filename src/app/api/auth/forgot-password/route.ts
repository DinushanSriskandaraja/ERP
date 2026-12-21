import crypto from 'crypto';
import { getSupabaseAdmin } from '@/lib/db';
import { sendPasswordResetEmail } from '@/lib/mail';

export async function POST(request: Request) {
  try {
    const supabase = getSupabaseAdmin();
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return Response.json(
        { error: 'Please provide an email address' },
        { status: 400 }
      );
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const escapedEmail = normalizedEmail.replace(/[%_\\]/g, '\\$&');

    const { data: employee, error } = await supabase
      .from('employees')
      .select('id, name, email')
      .ilike('email', escapedEmail)
      .maybeSingle();

    if (error) throw error;

    if (!employee) {
      return Response.json({
        success: true,
        message:
          'If an active account is registered with this email, a reset link will be sent shortly.',
      });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();

    const { error: updateError } = await supabase
      .from('employees')
      .update({
        reset_password_token: resetToken,
        reset_password_expires: expiresAt,
      })
      .eq('id', employee.id);

    if (updateError) throw updateError;

    await sendPasswordResetEmail(employee.email, employee.name, resetToken);

    return Response.json({
      success: true,
      message:
        'If an active account is registered with this email, a reset link will be sent shortly.',
    });
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Forgot password request failed' },
      { status: 500 }
    );
  }
}
