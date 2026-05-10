import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const member_id = Number(searchParams.get('member_id'));
    const txn_year = Number(searchParams.get('txn_year'));
    const month_id = Number(searchParams.get('month_id'));

    if (!member_id || !txn_year || !month_id) {
      return NextResponse.json(
        { message: 'member_id, txn_year, and month_id are required.' },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from('member_transactions')
      .select('*')
      .eq('member_id', member_id)
      .eq('txn_year', txn_year)
      .eq('month_id', month_id)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }

    return NextResponse.json({
      transaction: data ?? null,
      exists: !!data,
    });
  } catch (error) {
    return NextResponse.json(
      { message: 'Unexpected server error.', error: String(error) },
      { status: 500 }
    );
  }
}