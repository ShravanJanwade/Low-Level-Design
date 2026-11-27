import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-[70ch] flex-col gap-4 px-4 py-16 sm:px-8">
      <h1 className="font-display text-title-sm font-semibold text-ink">Page not found</h1>
      <p className="text-body text-ink">Nothing lives at this address. Try the search (Ctrl K), or head back to your lessons.</p>
      <Link to="/" className="text-ui text-blueprint underline underline-offset-2">
        Go to Home
      </Link>
    </div>
  );
}
