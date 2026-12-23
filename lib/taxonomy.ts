import { getCategories, getSubCategories, getTagsBySubCategory } from "@/data/tags";

import { getByTag } from "./tags";
import { slugify } from "./utils";

/** How many of a tag's posts the tags page previews. */
const PREVIEW_POSTS = 3;

export type TagPost = { slug: string; title: string; year: number; cover: string };

export type TaxonomyTag = {
  tag: string;
  slug: string;
  /** How many posts the tag's page lists. */
  count: number;
  /** The newest posts. */
  latest: TagPost[];
};

export type TaxonomyCategory = {
  category: string;
  id: string;
  groups: { name: string; description: string; tags: TaxonomyTag[] }[];
};

function toTaxonomyTag({ tag, slug }: { tag: string; slug: string }): TaxonomyTag {
  const posts = getByTag(slug).sort((a, b) => b.date.getTime() - a.date.getTime());
  return {
    tag,
    slug,
    count: posts.length,
    latest: posts.slice(0, PREVIEW_POSTS).map(({ slug, title, date, cover }) => ({
      slug,
      title,
      year: date.getUTCFullYear(),
      cover,
    })),
  };
}

/** The categories with the groups and tags in use on the blog; empty ones are left out. */
export function getTaxonomy(): TaxonomyCategory[] {
  return getCategories()
    .map((category) => ({
      category,
      id: slugify(category),
      groups: getSubCategories(category)
        .map(({ name, description }) => ({
          name,
          description,
          tags: getTagsBySubCategory(name)
            .map(toTaxonomyTag)
            .filter(({ count }) => count > 0),
        }))
        .filter(({ tags }) => tags.length > 0),
    }))
    .filter(({ groups }) => groups.length > 0);
}
