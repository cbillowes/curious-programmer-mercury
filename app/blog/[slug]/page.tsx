import { notFound } from "next/navigation";

import { getArticlesByYearOrSlug } from "@/lib/articles";
import { getPageMetadata } from "@/lib/utils";
import { Container } from "@/components/container";
import { ArticleContent } from "@/components/content";
import { Hero } from "@/components/hero";
import { Page } from "@/components/page";
import { PageHeading } from "@/components/page-heading";
import { Preview } from "@/components/preview";

type Props = {
  params: {
    slug: string;
  };
};

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const data = getArticlesByYearOrSlug(slug);
  if (data) {
    if (Array.isArray(data)) {
      if (data.length === 0) notFound();
      return getPageMetadata({
        title: `Articles from ${slug}`,
        description: `Scan through a mixture of technical and soft skill articles written in ${slug} for software engineering.`,
        slug: `/blog/${slug}`,
        image: "/blog.webp",
        type: "website",
      });
    }
    return getPageMetadata({
      title: data.title,
      description: data.abstract ?? "",
      slug: data.slug,
      image: data.cover,
      date: data.date,
      type: "article",
    });
  }
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;

  const data = getArticlesByYearOrSlug(slug);

  if (!Array.isArray(data)) {
    if (data) {
      return (
        <Page>
          <Hero
            image={data.cover}
            title={data.title}
            credit={data.credit}
            creditLink={data.creditLink}
            creditSource={data.creditSource}
          />
          <Container>
            <ArticleContent article={data} />
          </Container>
        </Page>
      );
    } else {
      notFound();
    }
  }

  if (data.length === 0) {
    notFound();
  }

  return (
    <Page>
      <Container>
        <PageHeading>{slug} Articles</PageHeading>
        <ul>
          {data.map((article, index) => (
            <Preview key={index} index={index} data={article} />
          ))}
        </ul>
      </Container>
    </Page>
  );
}
