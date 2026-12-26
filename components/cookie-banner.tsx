"use client";

import { useEffect, useState } from "react";
import NextLink from "next/link";

import { CONSENT_COOKIE, type Consent } from "@/lib/analytics";
import { Button } from "@/components/button";

const OPEN_EVENT = "open-cookie-banner";
const ONE_YEAR = 60 * 60 * 24 * 365;

/** Asks whether Google Analytics may run. It doesn't until the visitor accepts. */
export function CookieBanner({ value }: { value?: string }) {
  const [show, setShow] = useState(value !== "accepted" && value !== "declined");
  const [isReopened, setIsReopened] = useState(false);

  useEffect(() => {
    const open = () => {
      setIsReopened(true);
      setShow(true);
    };
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  function choose(consent: Consent) {
    document.cookie = `${CONSENT_COOKIE}=${consent}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
    setShow(false);
    if (consent === "accepted") {
      window.startAnalytics?.();
    } else if (window.gtag) {
      // It can't be unloaded once it runs. The script in <head> clears its cookies.
      window.location.reload();
    }
  }

  if (!show) return null;

  return (
    <section
      aria-label="Cookies"
      className="fixed right-1 bottom-1 left-1 z-100 rounded bg-white p-4 text-black shadow-lg dark:bg-black dark:text-white print:hidden"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <p>
          May I use Google Analytics cookies to see which posts people read? Everything works either
          way. More in the{" "}
          <NextLink href="/privacy#cookies" className="underline underline-offset-4">
            privacy policy
          </NextLink>
          .
        </p>
        <div className="flex shrink-0 gap-3">
          <Button
            autoFocus={isReopened}
            onClick={() => choose("declined")}
            className="flex-1 md:flex-none"
          >
            Decline
          </Button>
          <Button onClick={() => choose("accepted")} className="flex-1 md:flex-none">
            Accept
          </Button>
        </div>
      </div>
    </section>
  );
}

/** Shows the banner again, to change an earlier choice. */
export function CookieSettingsButton() {
  return (
    <Button onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
      Change your cookie choice
    </Button>
  );
}
