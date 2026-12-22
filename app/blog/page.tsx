import { notFound } from "next/navigation";

import { getArticles } from "@/lib/articles";
import { getPageMetadata } from "@/lib/utils";
import { ArticleList } from "@/components/article-list";
import { Container } from "@/components/container";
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
          <ArticleList
            items={data
              .sort((a, b) => b.number - a.number)
              .map(({ slug, title, number, featured }) => ({ slug, title, number, featured }))}
          />
        </div>
      </Container>
    </Page>
  );
}
