import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Employee from '@/models/Employee';
import { hashPassword } from '@/lib/crypto';

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { token, password } = body;

    if (!token || !password) {
      return NextResponse.json({ error: 'Missing reset token or new password' }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters long' }, { status: 400 });
    }

    // Find employee with valid, non-expired token
    const employee = await Employee.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!employee) {
      return NextResponse.json({ error: 'Password reset link is invalid or has expired' }, { status: 400 });
    }

    // Hash and update password
    employee.password = hashPassword(password);
    
    // Clear reset token fields
    employee.resetPasswordToken = undefined;
    employee.resetPasswordExpires = undefined;
    
    await employee.save();

    return NextResponse.json({
      success: true,
      message: 'Your password has been reset successfully. You can now log in.',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Reset password failed' }, { status: 500 });
  }
}
