"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="page grid min-h-[60dvh] place-items-center text-center">
      <div><h1 className="text-4xl font-extrabold">That did not work</h1><p className="mt-2 mb-6 text-lg text-muted">Your saved designs are safe. Try loading this page again.</p><button className="btn-primary" onClick={reset}>Try again</button></div>
    </div>
  );
}
