import { notFound } from "next/navigation";

import { getResumeEntry, getResumeSlugs } from "@/lib/resume";
import { getPageMetadata } from "@/lib/utils";
import { Container } from "@/components/container";
import { Page } from "@/components/page";
import { ResumeEntryPage } from "@/components/resume-entry";

export function generateStaticParams() {
  return getResumeSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/resume/[slug]">) {
  const { slug } = await params;
  const detail = getResumeEntry(slug);
  if (!detail) return;

  const { entry } = detail;
  const isRole = entry.category === "Career" || entry.category === "Education";
  return getPageMetadata({
    title: isRole && entry.subtitle ? `${entry.title} at ${entry.subtitle}` : entry.title,
    description: entry.summary ?? "",
    slug: entry.slug,
    image: detail.share,
    type: "article",
  });
}

export default async function ResumeEntryRoute({ params }: PageProps<"/resume/[slug]">) {
  const { slug } = await params;
  const detail = getResumeEntry(slug);
  if (!detail) notFound();

  return (
    <Page width="narrow">
      <Container>
        <ResumeEntryPage detail={detail} />
      </Container>
    </Page>
  );
}
