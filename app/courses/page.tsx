import { notFound } from "next/navigation";

import { getCourses } from "@/lib/courses";
import { getPageMetadata } from "@/lib/utils";
import { Container } from "@/components/container";
import { Page } from "@/components/page";
import { PageHeading } from "@/components/page-heading";
import { Preview } from "@/components/preview";

export async function generateMetadata() {
  return getPageMetadata({
    title: "Courses",
    description:
      "Explore a range of courses from Git to GCP to up your game in software engineering.",
    slug: "/courses",
    image: "/hero/courses.webp",
    type: "website",
  });
}

export default async function CoursesPage() {
  const data = getCourses();
  if (!data) notFound();

  return (
    <Page>
      <Container>
        <PageHeading>Courses</PageHeading>
        <ul>
          {data.map((item, index) => (
            <Preview key={index} index={index} data={item} />
          ))}
        </ul>
      </Container>
    </Page>
  );
}
