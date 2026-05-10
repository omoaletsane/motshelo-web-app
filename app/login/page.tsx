export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md rounded-2xl border bg-white p-6 shadow-sm">
      <h2 className="text-2xl font-semibold">Login</h2>
      <p className="mt-2 text-slate-600">Connect Supabase Auth here for admin access.</p>
      <form className="mt-6 space-y-4">
        <input type="email" placeholder="Email" />
        <input type="password" placeholder="Password" />
        <button type="button" className="w-full bg-slate-900 py-2 text-white">
          Sign In
        </button>
      </form>
    </div>
  );
}
