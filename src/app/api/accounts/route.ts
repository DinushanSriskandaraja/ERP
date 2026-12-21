import { getSupabaseAdmin } from '@/lib/db';
import { mapAccountTransaction } from '@/lib/mappers';

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from('account_transactions')
      .select('*')
      .order('date', { ascending: false });

    if (error) throw error;

    const transactions = (data || []).map((row) => mapAccountTransaction(row)!);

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

    return Response.json({
      transactions,
      summary: {
        totalIncome,
        totalExpense,
        netProfit,
      },
    });
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to fetch accounts' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = getSupabaseAdmin();
    const body = await request.json();
    const { type, amount, category, description, date } = body;

    if (!type || !amount || !category || !description) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!['income', 'expense'].includes(type)) {
      return Response.json({ error: 'Type must be income or expense' }, { status: 400 });
    }

    const txDate = date ? new Date(date) : new Date();

    const { data, error } = await supabase
      .from('account_transactions')
      .insert({
        type,
        amount: parseFloat(amount),
        category,
        description,
        date: txDate.toISOString(),
      })
      .select('*')
      .single();

    if (error) throw error;

    return Response.json(mapAccountTransaction(data), { status: 201 });
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to log transaction' },
      { status: 500 }
    );
  }
}
