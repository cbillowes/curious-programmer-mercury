"use client";

import { ComponentProps } from "react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import NProgress from "nprogress";
import { RiExternalLinkLine } from "react-icons/ri";

import { cn } from "@/lib/utils";
import { Tooltip } from "@/components/tooltip";

type Props = ComponentProps<"a"> & {
  hideExternal?: boolean;
  showTooltip?: boolean;
};

export function Link(props: Props) {
  const router = useRouter();
  const {
    href,
    className,
    children,
    hideExternal = false,
    showTooltip = true,
    title,
    ...rest
  } = props;

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Leave ⌘/Ctrl/Shift/Alt-clicks to the browser: they open a new tab or window, or download.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (!href) return;
    NProgress.start();
    router.push(href);
  };

  if ((typeof href === "string" && href.startsWith("http")) || props.target === "_blank") {
    return (
      <span className="inline-flex">
        <Tooltip content={showTooltip && title}>
          <a
            {...rest}
            aria-label={title}
            title={title}
            className={cn("inline-flex items-center gap-1", className)}
            target="_blank"
            rel="noreferrer nofollow"
            href={`${href}?utm_source=curiousprogrammer.dev&utm_medium=referral&utm_campaign=external_link`}
          >
            {children}
            {!hideExternal && (
              <RiExternalLinkLine className="size-4 cursor-pointer text-black opacity-50 dark:text-white" />
            )}
          </a>
        </Tooltip>
      </span>
    );
  }

  return (
    <span className="inline-flex">
      <Tooltip content={title}>
        <NextLink
          {...rest}
          aria-label={title}
          title={title}
          href={href ?? "#"}
          className={className}
          onClick={handleClick}
        >
          {children}
        </NextLink>
      </Tooltip>
    </span>
  );
}
