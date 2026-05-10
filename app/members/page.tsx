import { MemberForm } from '@/components/forms/member-form';
import { MembersTable } from '@/components/tables/members-table';
import { createAdminClient } from '@/lib/supabase/admin';

export default async function MembersPage() {
  const supabase = createAdminClient();

  const { data: members, error } = await supabase
    .from('members')
    .select('id, member_no, full_name, is_active')
    .order('member_no', { ascending: true });

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Members</h2>
      <MemberForm />
      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
          Failed to load members: {error.message}
        </div>
      ) : (
        <MembersTable members={members ?? []} />
      )}
    </div>
  );
}