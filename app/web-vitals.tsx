"use client";

import { useReportWebVitals } from "next/web-vitals";

import { trackEvent } from "@/lib/analytics";

type Metric = Parameters<typeof useReportWebVitals>[0] extends (metric: infer M) => void
  ? M
  : never;

/** The Core Web Vitals. The others only help to explain these. */
const CORE = ["LCP", "INP", "CLS"];

// Outside the component, as a new function on every render would report everything again.
function reportMetric({ name, value, rating }: Metric) {
  if (!CORE.includes(name)) return;
  trackEvent("web_vitals", {
    metric_name: name,
    // CLS is a small score; the others are in milliseconds.
    metric_value: name === "CLS" ? Number(value.toFixed(3)) : Math.round(value),
    metric_rating: rating,
  });
}

export function WebVitals() {
  useReportWebVitals(reportMetric);
  return null;
}
