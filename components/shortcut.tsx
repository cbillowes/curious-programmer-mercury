import { Fragment } from "react";

/** What to call the keys whose symbol a screen reader would skip or misread. */
const KEY_NAMES: Record<string, string> = {
  "⌘": "Command",
  "⌥": "Option",
  "⇧": "Shift",
  "⌃": "Control",
  "⇪": "Caps Lock",
  "⇥": "Tab",
  "⎋": "Escape",
  "⌫": "Delete",
  "↵": "Return",
  "⏎": "Return",
  "↑": "Up Arrow",
  "↓": "Down Arrow",
  "←": "Left Arrow",
  "→": "Right Arrow",
};

function Key({ children }: { children: string }) {
  const name = KEY_NAMES[children];
  return (
    <kbd className="inline-flex min-w-7 items-center justify-center rounded-md border border-b-3 border-gray-300 bg-gray-50 px-1.5 py-0.5 font-sans text-sm leading-tight font-semibold text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200">
      {name ? (
        <span role="img" aria-label={name}>
          {children}
        </span>
      ) : (
        children
      )}
    </kbd>
  );
}

/** A keyboard shortcut drawn as keys. `keys` are separated by spaces, such as `⌘ Shift P`. */
export function Shortcut({ keys }: { keys: string }) {
  return (
    <kbd className="font-sans whitespace-nowrap">
      {keys
        .trim()
        .split(/\s+/)
        .map((key, index) => (
          <Fragment key={index}>
            {index > 0 && " "}
            <Key>{key}</Key>
          </Fragment>
        ))}
    </kbd>
  );
}
