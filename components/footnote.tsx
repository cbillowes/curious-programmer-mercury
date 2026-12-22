/**
 * A short caption under a diagram, image or code block, written in markdown as
 * a fenced `footnote` block.
 */
export function Footnote({ children }: { children: string }) {
  return <div className="footnote -mt-2 text-center text-sm opacity-80">{children.trim()}</div>;
}
