import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import { LuInfo, LuOctagonX, LuTriangleAlert } from "react-icons/lu";

const callouts = {
  warning: { label: "Warning", icon: LuTriangleAlert },
  alert: { label: "Alert", icon: LuOctagonX },
  note: { label: "Note", icon: LuInfo },
} satisfies Record<string, { label: string; icon: IconType }>;

export type CalloutType = keyof typeof callouts;

export function isCalloutType(type: unknown): type is CalloutType {
  return typeof type === "string" && Object.hasOwn(callouts, type);
}

/** Emphasised text with an icon, written as `> [!WARNING]`, `> [!ALERT]` or `> [!NOTE]`; coloured in globals.css. */
export function Callout({ type, children }: { type: CalloutType; children: ReactNode }) {
  const { label, icon: Icon } = callouts[type];
  return (
    <div className="emphasis" data-type={type}>
      <Icon className="emphasis-icon" aria-hidden="true" />
      <div className="emphasis-text">
        <span className="sr-only">{label}: </span>
        {children}
      </div>
    </div>
  );
}
