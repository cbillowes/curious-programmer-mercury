import path from "path";
import { clsx, type ClassValue } from "clsx";
import removeMd from "remove-markdown";
import { twMerge } from "tailwind-merge";

import { WEBSITE_URL } from "./config";

export const cn = (...inputs: ClassValue[]) => {
  return twMerge(clsx(inputs));
};

export const toDateString = (date: Date) => {
  return new Date(date).toLocaleDateString("en-MU", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export function extractExcerpt(content: string, maxLength: number = 160): string {
  // Remove markdown, including the marker of `>!` and `> [!WARNING]` emphasis (but not of a quoted image)
  // and the prefix of `kbd:` shortcuts
  const text = removeMd(
    content
      .replace(/^(\s*>\s?)(?:\[!(?:WARNING|ALERT|NOTE)\]|!(?!\[))/gm, "$1")
      .replace(/`kbd:/g, "`"),
  )
    .replace(/\s+/g, " ")
    .trim();

  // If content is shorter than maxLength, return as is
  if (text.length <= maxLength) {
    return text;
  }

  // Cut at maxLength and find last complete word
  let excerpt = text.slice(0, maxLength);
  const lastSpace = excerpt.lastIndexOf(" ");

  if (lastSpace > 0) {
    excerpt = excerpt.slice(0, lastSpace);
  }

  return excerpt + "...";
}

export function toHeroImageUrl(path: string, value: string = "default-01.jpg") {
  if (value?.startsWith("http")) {
    return value;
  }
  return `/${path}/${value}`;
}

export function toProperCase(value: string) {
  return value.replace(/\w\S*/g, function (txt) {
    return txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase();
  });
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[',\?\!]+/gi, "")
    .replace(/[^a-z0-9]+/gi, "-");
}

export function slugifyTag(tag: string): string {
  const slug = tag.replace(/\s+/g, "-").toLowerCase();
  return `/tag/${slug}`;
}

function getCanonicalUrl(slug: string): string {
  if (slug.startsWith("http")) return slug;
  const normalizedSlug = slug.startsWith("/") ? slug : `/${slug}`;
  return `${WEBSITE_URL}${normalizedSlug}`;
}

function getImageType(url: string): string {
  const extension = url.split(".").pop()?.toLowerCase() || "";
  switch (extension) {
    case "png":
      return "image/png";
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "gif":
      return "image/gif";
    case "webp":
      return "image/webp";
    default:
      return "image/*";
  }
}

function getShareImageUrl(imagePath: string) {
  const ext = path.extname(imagePath);
  const newBaseName = imagePath.replace(ext, ".jpg").replace("/hero/", "/share/");
  return getCanonicalUrl(newBaseName);
}

export function getPageMetadata({
  title = "",
  description = "",
  slug = "/",
  image = "default-01.jpg",
  date,
  type = "website",
}: {
  title?: string;
  description?: string;
  slug?: string;
  image?: string;
  date?: Date;
  type: "article" | "website";
}) {
  const canonicalUrl = getCanonicalUrl(slug);
  // These images are converted automatically through the share-images.mjs script registered in nodemon
  const imageUrl = getShareImageUrl(image);
  const imageType = getImageType(imageUrl);
  const pageTitle = `${title} | Curious Programmer${
    title.length < 20 ? " - A curious place for a curious mind" : ""
  }`;

  return {
    title: pageTitle,
    authors: [{ name: "Clarice Bouwer" }],
    description: `${description.substring(0, 140)}${description.length > 140 ? "..." : ""}`,
    imageUrl,
    url: canonicalUrl,
    type,
    openGraph: {
      siteName: "Curious Programmer",
      title: pageTitle,
      description,
      url: canonicalUrl,
      images: [
        {
          url: imageUrl,
          width: 400,
          height: 400,
          alt: title,
          type: imageType,
        },
      ],
      type: type,
      publishedTime: date,
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description,
      images: [imageUrl],
    },
    alternates: {
      canonical: canonicalUrl,
    },
  };
}
