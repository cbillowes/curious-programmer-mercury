import { notFound } from "next/navigation";

import { getCourseBySlug, getCoursePageBySlug } from "@/lib/courses";
import { getPageMetadata } from "@/lib/utils";
import { Container } from "@/components/container";
import { CoursePageContent } from "@/components/content";
import { Hero } from "@/components/hero";
import { Page } from "@/components/page";

function getPageSlug(slug: string, number: string, pageSlug: string) {
  return `/courses/${slug}/${number}/${pageSlug}`;
}

type Props = {
  params: {
    slug: string;
    number: string;
    pageSlug: string;
  };
};

export async function generateMetadata({ params }: Props) {
  const { slug, number, pageSlug } = await params;
  const data = getCoursePageBySlug(getPageSlug(slug, number, pageSlug));
  if (data) {
    return getPageMetadata({
      title: data.title,
      description: data.abstract ?? "",
      slug: data.slug,
      image: data.cover ?? "",
      date: data.date,
      type: "article",
    });
  }
}

export default async function CoursePagePage({ params }: Props) {
  const { slug, number, pageSlug } = await params;
  const data = getCoursePageBySlug(getPageSlug(slug, number, pageSlug));
  if (!data) notFound();
  const course = getCourseBySlug(slug);

  return (
    <Page width="narrow">
      {data.cover && (
        <Hero
          image={data.cover}
          title={data.title}
          credit={data.course?.credit}
          creditLink={data.course?.creditLink}
          creditSource={data.course?.creditSource}
        />
      )}
      <Container>
        <CoursePageContent coursePage={data} course={course!} />
      </Container>
    </Page>
  );
}
