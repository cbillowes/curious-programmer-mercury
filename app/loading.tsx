import { Spinner } from "@/components/spinner";

export default function Loading() {
  // Shown while a route segment suspends.
  // See: https://nextjs.org/docs/app/api-reference/file-conventions/loading
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Spinner size="xl" aria-label="Loading..." />
      <div data-beacon="loading" />
    </div>
  );
}
