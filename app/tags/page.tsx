import { getTaxonomy } from "@/lib/taxonomy";
import { getPageMetadata } from "@/lib/utils";
import { CuriousField } from "@/components/curious-field";
import { Page } from "@/components/page";
import { TagExplorer } from "@/components/tag-explorer";

/** Matches the header and the other pages. */
const CONTENT_WIDTH = "mx-auto max-w-sm md:max-w-3xl";

export async function generateMetadata() {
  return getPageMetadata({
    title: "Tags",
    description:
      "I write about technical and soft skills. Browse content using the tags associated to the content on my blog.",
    slug: "/tags",
    image: "/hero/tag.webp",
    type: "website",
  });
}

export default function TagsPage() {
  return (
    <Page>
      <section
        aria-labelledby="tags-heading"
        className="relative isolate px-4 pt-14 pb-20 md:pt-20 md:pb-24"
      >
        <CuriousField />
        <div className={CONTENT_WIDTH}>
          <div data-field-avoid className="w-fit animate-rise">
            <h1
              id="tags-heading"
              className="text-4xl leading-tight font-extrabold tracking-tighter text-gray-900 md:text-6xl dark:text-white"
            >
              Follow a tag
            </h1>
            <p className="mt-2 max-w-xl text-gray-600 md:text-lg dark:text-gray-300">
              The bigger the tag, the more I&rsquo;ve written about it. Press one to see the latest.
            </p>
          </div>
        </div>
      </section>

      <section aria-label="All tags" className="px-4 pb-20">
        <div className={CONTENT_WIDTH}>
          <TagExplorer taxonomy={getTaxonomy()} />
        </div>
      </section>
    </Page>
  );
}
