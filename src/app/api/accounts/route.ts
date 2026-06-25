import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import AccountTransaction from '@/models/AccountTransaction';

export async function GET() {
  try {
    await connectToDatabase();
    
    const transactions = await AccountTransaction.find({}).sort({ date: -1 }).lean();

    // Compute aggregates
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach((tx) => {
      if (tx.type === 'income') {
        totalIncome += tx.amount;
      } else {
        totalExpense += tx.amount;
      }
    });

    const netProfit = totalIncome - totalExpense;

    return NextResponse.json({
      transactions,
      summary: {
        totalIncome,
        totalExpense,
        netProfit,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch accounts' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { type, amount, category, description, date } = body;

    if (!type || !amount || !category || !description) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!['income', 'expense'].includes(type)) {
      return NextResponse.json({ error: 'Type must be income or expense' }, { status: 400 });
    }

    const txDate = date ? new Date(date) : new Date();

    const newTransaction = await AccountTransaction.create({
      type,
      amount: parseFloat(amount),
      category,
      description,
      date: txDate,
    });

    return NextResponse.json(newTransaction, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to log transaction' }, { status: 500 });
  }
}
