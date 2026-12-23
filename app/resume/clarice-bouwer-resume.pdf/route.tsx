import { renderToBuffer } from "@react-pdf/renderer";

import { getResumeGroups } from "@/lib/resume";
import { ResumePdf } from "@/components/resume-pdf";

/** Built once with the site, so the PDF always matches the resume's content. */
export const dynamic = "force-static";

export async function GET() {
  const groups = getResumeGroups();
  const getEntries = (category: string) =>
    groups.find(({ key }) => key === category)?.entries ?? [];

  const pdf = await renderToBuffer(
    <ResumePdf career={getEntries("Career")} education={getEntries("Education")} />,
  );

  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="clarice-bouwer-resume.pdf"',
    },
  });
}
