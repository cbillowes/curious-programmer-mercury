"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { FaHouse, FaNewspaper } from "react-icons/fa6";

import { trackEvent } from "@/lib/analytics";
import { Link } from "@/components/link";
import {
  Highlight,
  primaryActionClasses,
  secondaryActionClasses,
  StatusMessage,
} from "@/components/status";

/** What the 404 page shows: the path that went nowhere and ways back. */
export function NotFoundMessage() {
  const pathname = usePathname();

  useEffect(() => {
    trackEvent("page_not_found", { page_referrer: document.referrer });
  }, [pathname]);

  return (
    <StatusMessage
      id="not-found-heading"
      code="404"
      label="Page not found"
      title={
        <>
          This page took a <Highlight>wrong turn</Highlight>.
        </>
      }
      description={
        <>
          It may have moved, been renamed or never existed at all. Search with{" "}
          <kbd className="rounded border border-gray-300 bg-white px-1.5 py-0.5 font-mono text-sm dark:border-gray-600 dark:bg-gray-800">
            ⌘K
          </kbd>
          , or pick up one of the reads below.
        </>
      }
      actions={
        <>
          <Link href="/" className={primaryActionClasses}>
            <FaHouse aria-hidden="true" /> Go home
          </Link>
          <Link href="/blog" className={secondaryActionClasses}>
            <FaNewspaper aria-hidden="true" /> Browse the blog
          </Link>
        </>
      }
      terminal={[
        { text: `cd ${pathname}`, command: true },
        { text: `cd: no such file or directory: ${pathname}`, tone: "error" },
      ]}
    />
  );
}
