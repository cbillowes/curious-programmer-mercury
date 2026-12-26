import { PRODUCTION_HOST } from "@/lib/config";

const GA_ID = "G-475QC81Y7F";

/** Holds the visitor's answer to components/cookie-banner.tsx. */
export const CONSENT_COOKIE = "cookie-consent";
export type Consent = "accepted" | "declined";

/**
 * Runs in <head>, so events can queue up from the first render. It only does anything on the
 * live site, as development and deploy previews would otherwise count as visits, and only
 * starts Google Analytics for visitors who accepted its cookies.
 *
 * Google Analytics records page views (including in-site navigation), scrolls, clicks to other
 * sites and file downloads by itself.
 */
export const ANALYTICS_SCRIPT = `(() => {
  if (location.hostname !== ${JSON.stringify(PRODUCTION_HOST)}) return;
  window.startAnalytics = () => {
    if (window.gtag) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", ${JSON.stringify(GA_ID)});
    const load = () => {
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://www.googletagmanager.com/gtag/js?id=${GA_ID}";
      document.head.append(script);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", load);
    else load();
  };
  const cookies = document.cookie.split("; ");
  if (cookies.includes("${CONSENT_COOKIE}=accepted")) {
    window.startAnalytics();
    return;
  }
  // Left from before the visitor declined, or from when nobody was asked.
  for (const name of cookies.map((cookie) => cookie.split("=")[0])) {
    if (!/^_ga(_|$)/.test(name)) continue;
    document.cookie = name + "=; path=/; max-age=0; domain=${PRODUCTION_HOST}";
  }
})();`;

/**
 * What is measured beyond the defaults. Reports only show a parameter once it is registered
 * as a custom dimension or metric in Google Analytics, unless it is one of its own
 * (`content_type`, `method`, `search_term`, `page_referrer`).
 */
type AnalyticsEvents = {
  /** Reached the end of the text after spending long enough on it. See components/read-tracker.tsx. */
  article_read: { content_type: string; reading_minutes: number };
  /** One per use of the search, with what was typed last. */
  search: { search_term: string; result_count?: number; opened?: string };
  share: { method: string; content_type: "page" | "quote" };
  /** A track started from the beginning; carrying on after a pause doesn't count. See lib/music.ts. */
  play_music: { track: string };
  /** Not `language`, which would replace the language of the visitor. */
  copy_code: { code_language: string };
  page_not_found: { page_referrer: string };
  exception: { description: string; fatal: boolean };
  web_vitals: { metric_name: string; metric_value: number; metric_rating: string };
};

declare global {
  interface Window {
    /** Only there on the live site. */
    startAnalytics?: () => void;
    /** Only there once analytics has started. */
    gtag?: (command: "event", name: string, params: object) => void;
  }
}

export function trackEvent<Name extends keyof AnalyticsEvents>(
  name: Name,
  params: AnalyticsEvents[Name],
) {
  window.gtag?.("event", name, params);
}

/** Adds the UTM parameters that tell analytics where a visit came from. */
function addCampaign(url: string, source: string, medium: string, campaign: string) {
  const tagged = new URL(url);
  tagged.searchParams.set("utm_source", source);
  tagged.searchParams.set("utm_medium", medium);
  tagged.searchParams.set("utm_campaign", campaign);
  return tagged.href;
}

/**
 * The link to share on `network`. Most apps don't say where a visitor came from, so without
 * the parameters these visits count as direct traffic.
 */
export function getShareUrl(url: string, network: string) {
  const source = network.toLowerCase().replace(/\s+/g, "_");
  return addCampaign(url, source, source === "email" ? "email" : "social", "share");
}

/**
 * Tells other websites that a visitor came from here. Links to this site are left alone, as
 * the parameters would overwrite where the visitor really came from.
 */
export function getOutgoingUrl(href: string) {
  if (!/^https?:/.test(href) || !URL.canParse(href)) return href;
  if (new URL(href).hostname === PRODUCTION_HOST) return href;
  return addCampaign(href, PRODUCTION_HOST, "referral", "external_link");
}
