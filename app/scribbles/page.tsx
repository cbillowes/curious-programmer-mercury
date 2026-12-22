import { notFound } from "next/navigation";

import { getScribbles } from "@/lib/scribbles";
import { getPageMetadata } from "@/lib/utils";
import { FeaturedBadge } from "@/components/articles";
import { Container } from "@/components/container";
import { Link } from "@/components/link";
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
            {data
              .sort((a, b) => b.number - a.number)
              .map(({ slug, title, number, featured }) => (
                <div
                  key={slug}
                  className="flex items-center justify-between border-b border-dashed px-4 hover:bg-pink-600 hover:text-white"
                >
                  <Link href={slug} className="block w-full py-4">
                    #{number}. {title}
                  </Link>
                  <div className="flex items-center gap-2">
                    <FeaturedBadge featured={featured} />
                  </div>
                </div>
              ))}
          </div>
          {/* <ul>
            {data.map((article, index) => (
              <Preview
                key={index}
                index={index}
                data={article}
              />
            ))}
          </ul> */}
        </Container>
      </Page>
    </div>
  );
}
