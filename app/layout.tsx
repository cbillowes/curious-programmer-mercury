import { Suspense } from "react";
import { cookies } from "next/headers";

import { ANALYTICS_SCRIPT, CONSENT_COOKIE } from "@/lib/analytics";
import { fontVariables } from "@/lib/fonts";
import { THEME_MODE_SCRIPT } from "@/lib/theme-mode";
import { CookieBanner } from "@/components/cookie-banner";
import { ProgressBar } from "@/components/progress-bar";
import { WebVitals } from "@/app/web-vitals";

import "./globals.css";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const cookieConsent = cookieStore.get(CONSENT_COOKIE);

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Sets the `dark` class before the first paint to avoid a flash of the wrong theme. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_MODE_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: ANALYTICS_SCRIPT }} />
      </head>
      <body className={`${fontVariables} antialiased`}>
        <Suspense fallback={null}>
          <ProgressBar>
            {children}
            <CookieBanner value={cookieConsent?.value} />
          </ProgressBar>
        </Suspense>
      </body>
      <WebVitals />
    </html>
  );
}
