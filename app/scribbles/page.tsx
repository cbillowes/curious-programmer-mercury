import { notFound } from "next/navigation";

import { toContentListItems } from "@/lib/content-list";
import { getScribbles } from "@/lib/scribbles";
import { getPageMetadata } from "@/lib/utils";
import { Container } from "@/components/container";
import { ContentList } from "@/components/content-list";
import { Page } from "@/components/page";
import { PageHeading } from "@/components/page-heading";

export async function generateMetadata() {
  return getPageMetadata({
    title: "Scribbles",
    description:
      "Short snippets of thoughts and musings on programming and technology for software engineering.",
    slug: "/scribbles",
    image: "/hero/scribbles.webp",
    type: "website",
  });
}

export default async function ScribblesPage() {
  const data = getScribbles();
  if (!data) notFound();

  return (
    <div>
      <Page>
        <Container>
          <PageHeading>Scribbles</PageHeading>
          <p className="mx-auto mb-8 max-w-sm text-center text-gray-600 md:max-w-3xl dark:text-gray-300">
            Short notes for something interesting that I often refer back to.
          </p>
          <div className="mx-auto max-w-sm md:max-w-3xl">
            <ContentList items={toContentListItems(data)} noun="scribbles" />
          </div>
        </Container>
      </Page>
    </div>
  );
}
