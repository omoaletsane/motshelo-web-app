import Link from 'next/link';

export function Navbar() {
  return (
    <div className="flex gap-4 border-b bg-green-700 px-6 py-3 text-white">
      <Link href="/" className="hover:underline">Dashboard</Link>
      <Link href="/members" className="hover:underline">Members</Link>
      <Link href="/transactions" className="hover:underline">Transactions</Link>
      <Link href="/distribution" className="hover:underline">Distribution</Link>
    </div>
  );
}