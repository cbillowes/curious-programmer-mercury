"use client";

import * as emoji from "node-emoji";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";

import { rehypeEmphasis } from "@/lib/emphasis";
import { rehypeFootnotes } from "@/lib/footnotes";
import { rehypeHeadingIds } from "@/lib/headings";
import { cn } from "@/lib/utils";
import { Alert } from "@/components/alert";
import { ArticleImage } from "@/components/article-image";
import { Badge } from "@/components/badge";
import { Callout, isCalloutType } from "@/components/callout";
import { CodeBlock, CodeInline } from "@/components/code-block";
import { GifPlayer } from "@/components/gif-player";
import { HeadingLink } from "@/components/heading-link";
import { Link } from "@/components/link";
import { Shortcut } from "@/components/shortcut";
import { Table } from "@/components/table";
import { isTweetScript, parseTweet, Tweet } from "@/components/tweet";

function YouTubeEmbed({ url }: { url: string }) {
  // Extract video ID from various YouTube URL formats
  const getVideoId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  };

  const videoId = getVideoId(url);

  if (!videoId) return <p>Invalid YouTube URL</p>;

  return (
    <div className="relative my-4 w-full pb-[56.25%]">
      <iframe
        className="absolute top-0 left-0 h-full w-full rounded-lg"
        src={`https://www.youtube.com/embed/${videoId}`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}

/**
 * A tag from a `tags:` directive. Given `tagLinks`, a tag that is a tag on the
 * blog links to its tag page, and any other tag is grey.
 */
function Tag({ tag, tagLinks }: { tag: string; tagLinks?: Record<string, string> }) {
  const href = tagLinks?.[tag];
  return (
    <li className="m-0! list-none! p-0! leading-none!">
      {href ? (
        <Link href={href} className="print:no-underline! print:after:hidden!">
          <Badge className="rounded-sm">{tag}</Badge>
        </Link>
      ) : (
        <Badge color={tagLinks ? "muted" : "info"} className="rounded-sm">
          {tag}
        </Badge>
      )}
    </li>
  );
}

function getLanguageFromClassName(className: string | undefined) {
  if (!className) return "";
  const match = /language-(\w+)/.exec(className);
  return match ? match[1] : "";
}

function getTitleFromClassName(className: string | undefined) {
  if (!className) return "";
  const match = /:title=([\w\/\.\-\[\]]+)/.exec(className);
  return match ? match[1] : "";
}

type MarkdownProps = {
  content: string;
  /** Links for the tags of `tags:` directives, keyed by tag; when given, other tags are grey. */
  tagLinks?: Record<string, string>;
};

export function Markdown({ content, tagLinks }: MarkdownProps) {
  const processedContent = emoji.emojify(content);

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeEmphasis, rehypeFootnotes, rehypeRaw, rehypeHeadingIds]}
      components={{
        // Diagrams are not code: keep them out of the code block's <pre>.
        pre: ({ node, children, ...props }) => {
          const code = node?.children[0];
          const className = code?.type === "element" ? code.properties.className : undefined;
          if (Array.isArray(className) && className.includes("language-mermaid")) {
            return <>{children}</>;
          }
          return <pre {...props}>{children}</pre>;
        },
        h2: ({ id = "", children }) => (
          <HeadingLink id={id} className="mb-4">
            <h2>{children}</h2>
          </HeadingLink>
        ),
        h3: ({ id = "", children }) => (
          <HeadingLink id={id} className="mb-4">
            <h3>{children}</h3>
          </HeadingLink>
        ),
        h4: ({ id = "", children }) => (
          <HeadingLink id={id} className="mb-4">
            <h4>{children}</h4>
          </HeadingLink>
        ),
        p: ({ children }) => <div className="paragraph mb-4 leading-7">{children}</div>,
        a: ({ href, children }) => <Link href={href ?? ""}>{children}</Link>,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        img: ({ src, alt }: any) => {
          const imageUrl = src.startsWith("http") ? src : src.replace("./", "/articles/");
          return (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="mx-auto my-4 max-w-full rounded-lg" alt={alt ?? ""} src={imageUrl} />
          );
        },
        table: ({ children }) => <Table>{children}</Table>,
        // Emphasised text with a type, such as `> [!WARNING]`, gets an icon.
        div: ({ node, children, ...props }) => {
          const type = node?.properties.dataType;
          return isCalloutType(type) ? (
            <Callout type={type}>{children}</Callout>
          ) : (
            <div {...props}>{children}</div>
          );
        },
        // Twitter's embed code becomes a card, so its script is not needed.
        blockquote: ({ node, children, ...props }) => {
          const tweet = parseTweet(node);
          return tweet ? <Tweet {...tweet} /> : <blockquote {...props}>{children}</blockquote>;
        },
        script: ({ node, ...props }) => (isTweetScript(node) ? null : <script {...props} />),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        code: ({ inline, className, children }: any) => {
          if (typeof children === "string") {
            if (children.startsWith("youtube:")) {
              return <YouTubeEmbed url={children.replace("youtube:", "").trim()} />;
            }
            if (children.startsWith("gif:")) {
              const filename = `/articles/${children.split(":")[1]}`;
              const caption = children.split(":caption=")[1] || "GIF animation";
              if (!filename) return null;
              return (
                <GifPlayer
                  src={filename}
                  still={filename.replace(".gif", "-still.png")}
                  alt={caption}
                />
              );
            }
            if (children.startsWith("alert:")) {
              const alert = children.replace("alert:", "").trim();
              const type = alert.split(":")[0].split("=")[1];
              const message = alert.split(":").slice(1).join(":").trim();
              return <Alert type={type} message={message} />;
            }
            if (children.startsWith("tags:")) {
              const tags = children.replace("tags:", "").trim().split(",");
              return (
                <ul className="my-4! ml-0! flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <Tag key={tag.trim()} tag={tag.trim()} tagLinks={tagLinks} />
                  ))}
                </ul>
              );
            }
            if (children.startsWith("badge:")) {
              const attributes = children.replace("badge:", "").trim();
              const [className, text] = attributes.split(",").map((s) => s.trim());
              return (
                <Badge
                  color={null}
                  className={cn("inline rounded-md px-2", className.replace("className=", ""))}
                >
                  {text.replace("text=", "")}
                </Badge>
              );
            }
            if (children.startsWith("pronounce:")) {
              const word = children.replace("pronounce:", "").trim();
              return <CodeInline language="">{word}</CodeInline>;
            }
            if (children.startsWith("kbd:")) {
              return <Shortcut keys={children.replace("kbd:", "")} />;
            }
            if (children.startsWith("img:")) {
              return <ArticleImage attributes={children} />;
            }
          }
          const language = getLanguageFromClassName(className);
          const title = getTitleFromClassName(className);

          return !inline && language ? (
            <div className="mb-4">
              <CodeBlock language={language} title={title}>
                {String(children)
                  .replace(/\n$/, "")
                  .replace(/```.\s*$/, "```")}
              </CodeBlock>
            </div>
          ) : (
            <CodeInline language={language}>{children}</CodeInline>
          );
        },
      }}
    >
      {processedContent}
    </ReactMarkdown>
  );
}
