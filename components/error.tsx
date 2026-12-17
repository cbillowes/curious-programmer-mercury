"use client";

import { useEffect } from "react";

import { IS_DEV } from "@/lib/config";
import { Button } from "@/components/button";
import { Container } from "@/components/container";
import { Page } from "@/components/page";
import { PageHeading } from "@/components/page-heading";

export function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    if (IS_DEV) console.error(error);
  }, [error]);

  return (
    <Page>
      <Container>
        <PageHeading>Something went wrong</PageHeading>
        <div className="flex items-center justify-center gap-4">
          <p>An unexpected error has occurred. Please try again later.</p>
          <Button onClick={reset}>Try Again</Button>
        </div>
      </Container>
    </Page>
  );
}
