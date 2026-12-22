import { notFound } from "next/navigation";

import { getArticles } from "@/lib/articles";
import { toContentListItems } from "@/lib/content-list";
import { getPageMetadata } from "@/lib/utils";
import { Container } from "@/components/container";
import { ContentList } from "@/components/content-list";
import { Page } from "@/components/page";
import { PageHeading } from "@/components/page-heading";

export async function generateMetadata() {
  return getPageMetadata({
    title: "Blog",
    description:
      "Read articles and musings on programming, technology, and software development by Curious Programmer.",
    slug: "/blog",
    image: "/hero/blog.webp",
    type: "website",
  });
}

export default async function BlogPage() {
  const data = getArticles();
  if (!data) notFound();

  return (
    <Page>
      <Container>
        <PageHeading>Blog</PageHeading>
        <div className="mx-auto max-w-sm md:max-w-3xl">
          <ContentList items={toContentListItems(data)} noun="articles" />
        </div>
      </Container>
    </Page>
  );
}
