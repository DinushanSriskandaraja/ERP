import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Employee from '@/models/Employee';
import crypto from 'crypto';
import { sendPasswordResetEmail } from '@/lib/mail';

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json({ error: 'Please provide an email address' }, { status: 400 });
    }

    const employee = await Employee.findOne({ email: email.toLowerCase() });
    
    // Privacy safeguard: do not explicitly expose whether email exists or not
    if (!employee) {
      return NextResponse.json({
        success: true,
        message: 'If an active account is registered with this email, a reset link will be sent shortly.',
      });
    }

    // Generate reset token (64 hex characters)
    const resetToken = crypto.randomBytes(32).toString('hex');
    
    // Save to employee record
    employee.resetPasswordToken = resetToken;
    employee.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour expiry
    await employee.save();

    // Dispatch email
    await sendPasswordResetEmail(employee.email, employee.name, resetToken);

    return NextResponse.json({
      success: true,
      message: 'If an active account is registered with this email, a reset link will be sent shortly.',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Forgot password request failed' }, { status: 500 });
  }
}
