import Link from "next/link";

export default function Offline() {
  return (
    <main className="min-h-screen bg-slate-50 grid place-items-center p-6 text-center">
      <div>
        <p className="text-cyan-700 text-5xl">✦</p>
        <h1 className="text-3xl font-black text-slate-900 mt-4">You’re offline</h1>
        <p className="text-slate-500 mt-3">
          Reconnect to continue using live IBF collaboration features.
        </p>
        <Link href="/" className="btn btn-primary mt-6">
          Try again
        </Link>
      </div>
    </main>
  );
}
