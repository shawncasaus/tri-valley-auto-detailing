"use client";

/**
 * Route-level error boundary used by Next.js when a page throws during render.
 */
import { useEffect } from "react";
import ErrorPage from "@/components/ErrorPage";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Page error:", error);
  }, [error]);

  return <ErrorPage resetError={reset} />;
}
