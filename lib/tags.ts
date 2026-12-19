import { allArticles, allCourses, allScribbles } from "@/.content-collections/generated";

import { getArticles } from "./articles";
import { getCourses } from "./courses";
import { getScribbles } from "./scribbles";
import { slugify } from "./utils";

export function getTags() {
  const articles = allArticles.map((article) => article.tags || []);
  const scribbles = allScribbles.map((scribble) => scribble.tags || []);
  const courses = allCourses.map((course) => course.tags || []);
  const tags = [...articles, ...scribbles, ...courses].flat();
  const uniqueTags = Array.from(new Set(tags));
  uniqueTags.sort((a, b) => a.localeCompare(b));
  return uniqueTags
    .map((tag) => {
      return {
        tag,
        count: tags.filter((t) => t === tag).length,
        slug: slugify(tag),
      };
    })
    .sort((a, b) => b.count - a.count);
}

/**
 * Links to the tag pages of those `names` that are also tags on the blog,
 * keyed by name. Names are matched case-insensitively.
 */
export function getTagLinks(names: string[]): Record<string, string> {
  const slugs = new Map(getTags().map(({ tag, slug }) => [tag.toLowerCase(), slug]));
  return Object.fromEntries(
    names.flatMap((name) => {
      const slug = slugs.get(name.toLowerCase());
      return slug ? [[name, `/tag/${slug}`]] : [];
    }),
  );
}

export function prettifyTag(tag: string) {
  return getTags().find((t) => t.slug === tag)?.tag;
}

export function getByTag(tag: string) {
  const tagName = prettifyTag(tag) ?? "";
  const articles = getArticles().filter((article) => article.tags?.includes(tagName));
  const scribbles = getScribbles().filter((scribble) => scribble.tags?.includes(tagName));
  const courses = getCourses().filter((course) => course.tags?.includes(tagName));
  const combined = [...articles, ...scribbles, ...courses];
  return combined.sort((a, b) => {
    return b.number - a.number;
  });
}
