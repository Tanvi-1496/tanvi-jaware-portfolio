import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[100svh] max-w-xl flex-col items-start justify-center px-6">
      <p className="eyebrow">404 · not found</p>
      <h1 className="mt-4 font-display text-4xl font-medium text-fg">This route didn't make it through the pipeline.</h1>
      <p className="mt-3 text-muted">The page you're looking for doesn't exist or has moved.</p>
      <Link href="/" className="btn btn-primary mt-8">
        Back to the portfolio
      </Link>
    </main>
  );
}
