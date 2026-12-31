import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page grid min-h-[60dvh] place-items-center text-center">
      <div><h1 className="text-4xl font-extrabold">This page ran out of time</h1><p className="mt-2 mb-6 text-lg text-muted">Today, on the other hand, is still going.</p><Link href="/" className="btn-primary">Back to today</Link></div>
    </div>
  );
}
