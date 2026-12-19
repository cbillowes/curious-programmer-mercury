import { ReactNode } from "react";
import { getCategories, getSubCategories, getTagsBySubCategory } from "@/data/tags";
import { BiCodeCurly } from "react-icons/bi";
import { FaHashtag, FaPeopleGroup } from "react-icons/fa6";
import { TbTools } from "react-icons/tb";

import { cn, getPageMetadata, slugify } from "@/lib/utils";
import { Container } from "@/components/container";
import { Link } from "@/components/link";
import { Page } from "@/components/page";
import { PageHeading } from "@/components/page-heading";

/** Icons and colours per category, matching the topics on the home page; tags take their category's colour. */
const categoryStyles: Record<
  string,
  {
    icon: ReactNode;
    iconClassName: string;
    hoverClassName: string;
    countHoverClassName: string;
  }
> = {
  "Soft Skills": {
    icon: <FaPeopleGroup className="text-yellow-700 dark:text-yellow-300" />,
    iconClassName: "bg-yellow-100 dark:bg-yellow-900",
    hoverClassName:
      "hover:border-yellow-500 hover:text-yellow-700 dark:hover:border-yellow-400 dark:hover:text-yellow-300",
    countHoverClassName: "group-hover:text-yellow-700 dark:group-hover:text-yellow-300",
  },
  "Software Engineering": {
    icon: <BiCodeCurly className="text-green-700 dark:text-green-300" />,
    iconClassName: "bg-green-100 dark:bg-green-900",
    hoverClassName:
      "hover:border-green-500 hover:text-green-700 dark:hover:border-green-400 dark:hover:text-green-300",
    countHoverClassName: "group-hover:text-green-700 dark:group-hover:text-green-300",
  },
  "Engineering Toolkit": {
    icon: <TbTools className="text-purple-700 dark:text-purple-300" />,
    iconClassName: "bg-purple-100 dark:bg-purple-900",
    hoverClassName:
      "hover:border-purple-500 hover:text-purple-700 dark:hover:border-purple-400 dark:hover:text-purple-300",
    countHoverClassName: "group-hover:text-purple-700 dark:group-hover:text-purple-300",
  },
};

const defaultCategoryStyle = {
  icon: <FaHashtag className="text-blue-700 dark:text-blue-300" />,
  iconClassName: "bg-blue-100 dark:bg-blue-900",
  hoverClassName:
    "hover:border-blue-500 hover:text-blue-700 dark:hover:border-blue-400 dark:hover:text-blue-300",
  countHoverClassName: "group-hover:text-blue-700 dark:group-hover:text-blue-300",
};

function getCategoryStyle(category: string) {
  return categoryStyles[category] ?? defaultCategoryStyle;
}

function CategoryIcon({ category, className }: { category: string; className?: string }) {
  const { icon, iconClassName } = getCategoryStyle(category);
  return (
    <span
      aria-hidden="true"
      className={cn("flex shrink-0 items-center justify-center", iconClassName, className)}
    >
      {icon}
    </span>
  );
}

/** The categories with the subcategories and tags in use on the blog; empty ones are left out. */
function getTaxonomy() {
  return getCategories()
    .map((category) => {
      const subCategories = getSubCategories(category)
        .map(({ name, description }) => ({ name, description, tags: getTagsBySubCategory(name) }))
        .filter(({ tags }) => tags.length > 0);
      return {
        category,
        id: slugify(category),
        subCategories,
        tagCount: subCategories.reduce((total, { tags }) => total + tags.length, 0),
      };
    })
    .filter(({ subCategories }) => subCategories.length > 0);
}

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

export default async function TagsPage() {
  const taxonomy = getTaxonomy();

  return (
    <Page>
      <Container>
        <div className="mx-auto max-w-sm md:max-w-3xl lg:max-w-5xl">
          <PageHeading>Tags</PageHeading>
          <p className="mx-auto max-w-3xl text-center text-gray-600 dark:text-gray-300">
            I write about a variety of topics related to software development, including technical
            and soft skills. To help you find content that interests you, I use tags to categorize
            my articles. Browse the tags below to discover articles on specific topics.
          </p>

          <nav aria-label="Tag categories" className="mt-8">
            <ul className="flex flex-wrap justify-center gap-2">
              {taxonomy.map(({ category, id, tagCount }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white py-1 pr-3 pl-1 text-sm font-medium text-gray-700 transition-colors dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300",
                      "focus-visible:ring-4 focus-visible:ring-primary-300 focus-visible:outline-none dark:focus-visible:ring-primary-800",
                      getCategoryStyle(category).hoverClassName,
                    )}
                  >
                    <CategoryIcon category={category} className="size-6 rounded-full text-xs" />
                    {category}
                    <span className="text-xs text-gray-500 dark:text-gray-400">{tagCount}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {taxonomy.map(({ category, id, subCategories, tagCount }) => (
            <section
              key={id}
              id={id}
              aria-labelledby={`${id}-heading`}
              className="mt-16 scroll-mt-24"
            >
              <header className="flex items-center gap-4 border-b border-gray-200 pb-4 dark:border-gray-800">
                <CategoryIcon category={category} className="size-12 rounded-xl text-2xl" />
                <div>
                  <h2
                    id={`${id}-heading`}
                    className="text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl dark:text-white"
                  >
                    {category}
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {tagCount} {tagCount === 1 ? "tag" : "tags"} in {subCategories.length}{" "}
                    {subCategories.length === 1 ? "group" : "groups"}
                  </p>
                </div>
              </header>

              <div className="divide-y divide-gray-200 dark:divide-gray-800">
                {subCategories.map(({ name, description, tags }) => (
                  <div key={name} className="grid gap-3 py-6 md:grid-cols-[16rem_1fr] md:gap-8">
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{name}</h3>
                      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{description}</p>
                    </div>
                    <ul className="flex flex-wrap content-start gap-2" aria-label={`${name} tags`}>
                      {tags.map(({ tag, slug, count }) => (
                        <li key={slug}>
                          <Link
                            href={`/tag/${slug}`}
                            className={cn(
                              "group inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-sm text-gray-700 transition-colors dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300",
                              getCategoryStyle(category).hoverClassName,
                            )}
                          >
                            {tag}
                            <span
                              className={cn(
                                "text-xs text-gray-500 tabular-nums transition-colors dark:text-gray-400",
                                getCategoryStyle(category).countHoverClassName,
                              )}
                            >
                              {count}
                              <span className="sr-only"> {count === 1 ? "post" : "posts"}</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </Container>
    </Page>
  );
}
