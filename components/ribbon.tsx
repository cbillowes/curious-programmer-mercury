import { ReactNode } from "react";

export function Ribbon({ children }: { children?: ReactNode }) {
  if (!children) return <></>;
  return (
    <div className="ribbon absolute right-0 z-40">
      <div className="backdrop absolute top-0 -right-1 inline-block h-36 w-36 overflow-hidden">
        {/* The band's centre sits on the corner box's diagonal (bottom-left to top-right), so the
            centred text lands in the middle of the part of the band that isn't clipped. */}
        <div className="absolute top-5.5 -right-15.5 h-10 w-52 rotate-45 transform overflow-hidden bg-pink-600 py-1 font-bold">
          <div className="flex h-full items-center justify-center border border-dashed border-white text-white">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
