import { notFound } from "next/navigation";

import { getCourseBySlug } from "@/lib/courses";
import { getPageMetadata } from "@/lib/utils";
import { Container } from "@/components/container";
import { CourseContent } from "@/components/content";
import { Hero } from "@/components/hero";
import { Page } from "@/components/page";

type Props = {
  params: {
    slug: string;
  };
};

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const data = getCourseBySlug(slug);
  if (data) {
    return getPageMetadata({
      title: data.title,
      description: data.abstract ?? "",
      slug: data.slug,
      image: data.cover,
      type: "article",
    });
  }
}

export default async function CoursePage({ params }: Props) {
  const { slug } = await params;

  const data = getCourseBySlug(slug);
  if (!data) notFound();

  return (
    <Page width="narrow">
      <Hero
        image={data.cover}
        title={data.title}
        credit={data.credit}
        creditLink={data.creditLink}
        creditSource={data.creditSource}
      />
      <Container>
        <CourseContent course={data} />
      </Container>
    </Page>
  );
}
