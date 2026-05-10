import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const member_no = Number(body.member_no);
    const full_name = String(body.full_name ?? '').trim();
    const phone = body.phone ? String(body.phone).trim() : null;
    const email = body.email ? String(body.email).trim() : null;

    if (!member_no || !full_name) {
      return NextResponse.json(
        { message: 'Member number and full name are required.' },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from('members')
      .insert([{ member_no, full_name, phone, email }])
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { message: error.message },
        { status: 500 }
      );
    }

    await supabase.from('audit_logs').insert([
      {
        action: 'CREATE',
        table_name: 'members',
        record_id: data.id,
        details: data,
      },
    ]);

    return NextResponse.json({
      message: 'Member created successfully.',
      member: data,
    });
  } catch (error) {
    return NextResponse.json(
      { message: 'Unexpected server error.', error: String(error) },
      { status: 500 }
    );
  }
}