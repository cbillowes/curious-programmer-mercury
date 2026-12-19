"use client";

import { Container } from "@/components/container";
import { ErrorMessage } from "@/components/error";
import { Page } from "@/components/page";

export default function ErrorBoundary({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <Page>
      <title>Something went wrong | Curious Programmer</title>
      <Container>
        <ErrorMessage error={error} retry={retry} />
      </Container>
    </Page>
  );
}
