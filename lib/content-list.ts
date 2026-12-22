import type { Article, Scribble } from "@/.content-collections/generated";

/** What a listing page needs to know about a post, kept small as it is sent to the browser. */
export type ContentListItem = {
  slug: string;
  title: string;
  number: number;
  year: number;
  /** The day and month, such as "9 Jan". */
  day: string;
  timeToRead: number;
  cover: string;
  tags: string[];
  featured: boolean;
};

/** Posts as list items, newest first. Dates are formatted here so server and browser agree on them. */
export function toContentListItems(posts: (Article | Scribble)[]): ContentListItem[] {
  return posts
    .map(({ slug, title, number, date, timeToRead, cover, tags, featured }) => ({
      slug,
      title,
      number,
      year: date.getUTCFullYear(),
      day: date.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }),
      timeToRead,
      cover,
      tags: tags ?? [],
      featured: featured ?? false,
    }))
    .sort((a, b) => b.number - a.number);
}

/** The most used tags, most used first. Tags used only once are left out. */
export function getTopTags(items: ContentListItem[], max: number): string[] {
  const counts = new Map<string, number>();
  for (const tag of items.flatMap((item) => item.tags)) {
    counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts]
    .filter(([, count]) => count > 1)
    .sort(([a, countA], [b, countB]) => countB - countA || a.localeCompare(b))
    .slice(0, max)
    .map(([tag]) => tag);
}
