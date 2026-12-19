import { Suspense } from "react";
import { cookies } from "next/headers";
import { GoogleAnalytics } from "@next/third-parties/google";

import { fontVariables } from "@/lib/fonts";
import { THEME_MODE_SCRIPT } from "@/lib/theme-mode";
import { CookieBanner } from "@/components/cookie-banner";
import { ProgressBar } from "@/components/progress-bar";
import { ScrollProgress } from "@/components/scroll-progress";
import { WebVitals } from "@/app/web-vitals";

import "./globals.css";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const cookieConsent = cookieStore.get("cookie-consent");

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Sets the `dark` class before the first paint to avoid a flash of the wrong theme. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_MODE_SCRIPT }} />
      </head>
      <body className={`${fontVariables} antialiased`}>
        <Suspense fallback={null}>
          <ProgressBar>
            <ScrollProgress>{children}</ScrollProgress>
            <CookieBanner value={cookieConsent?.value} />
          </ProgressBar>
        </Suspense>
      </body>
      <GoogleAnalytics gaId="G-475QC81Y7F" />
      <WebVitals />
    </html>
  );
}
