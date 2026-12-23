import { ReactNode } from "react";

import { CuriousField } from "@/components/curious-field";
import { ImageContainer } from "@/components/image-container";
import { Tilt } from "@/components/tilt";

/** The opening of the about and resume pages: a small portrait and a title over the glyph field. */
export function ProfileIntro({
  title,
  tagline,
  children,
}: {
  title: string;
  tagline: string;
  /** What goes below the title, such as links. */
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby="intro-heading"
      className="relative isolate px-4 pt-14 pb-20 md:pt-20 md:pb-24 print:p-0"
    >
      <CuriousField />
      <div className="mx-auto max-w-sm md:max-w-3xl print:max-w-none">
        <div data-field-avoid className="flex w-fit animate-rise items-center gap-5 md:gap-8">
          <Tilt className="shrink-0 print:hidden">
            <ImageContainer
              width={96}
              height={96}
              src="/headshot.webp"
              alt="Clarice Bouwer"
              className="rounded-full border-4 border-white shadow-lg dark:border-gray-700"
              priority={true}
            />
          </Tilt>
          <div>
            <h1
              id="intro-heading"
              className="text-4xl leading-tight font-extrabold tracking-tighter text-gray-900 md:text-6xl dark:text-white print:text-3xl"
            >
              {title}
            </h1>
            <p className="mt-1 text-gray-600 md:text-lg dark:text-gray-300">{tagline}</p>
          </div>
        </div>
        <div
          data-field-avoid
          className="mt-8 w-fit animate-rise [animation-delay:120ms] print:mt-2"
        >
          {children}
        </div>
      </div>
    </section>
  );
}
