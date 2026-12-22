"use client";

import { ReactNode, Ref, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { getGroup, sidebarItems } from "@/data/sidebar";
import { useClickOutside } from "@/hooks/use-click-outside";
import { useThemeMode } from "@/hooks/use-theme-mode";
import { FaCode, FaMoon, FaSun } from "react-icons/fa6";
import { HiMenuAlt1 } from "react-icons/hi";
import { MdClose } from "react-icons/md";

import { cn } from "@/lib/utils";
import { Link } from "@/components/link";
import { Search } from "@/components/search";

// Top-level links also stay active on their subpages, e.g. /resume/<slug>.
// Links in a dropdown only match exactly, so /blog/2024 does not also light up "All".
function isActive(active: string, to: string, includeSubpages: boolean) {
  if (active === to) return true;
  return includeSubpages && to !== "/" && active.startsWith(`${to}/`);
}

function MenuItemLink({
  active,
  to,
  icon,
  name,
  className,
  includeSubpages = false,
}: {
  active: string;
  to: string;
  name: string;
  icon?: ReactNode;
  className?: string;
  includeSubpages?: boolean;
}) {
  const current = isActive(active, to, includeSubpages);
  return (
    <Link
      href={to}
      aria-current={current ? "page" : undefined}
      className={cn(
        "group space-2 mx-2 flex w-[255px] items-center gap-2 rounded-lg px-4 py-2 text-base text-gray-900 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-900",
        current &&
          "bg-primary-600 text-primary-200 hover:bg-pink-500 hover:text-white dark:hover:bg-pink-500",
        className,
      )}
    >
      {icon}
      <span>{name}</span>
    </Link>
  );
}

function MenuItemDropdown({
  icon,
  name,
  items,
  active,
}: {
  icon?: string;
  name: string;
  items: {
    to: string;
    name: string;
    icon?: string;
  }[];
  active: string;
}) {
  const [expand, setExpand] = useState(name === getGroup(active)?.name);
  const id = name.replace(/\s+/g, "-").toLowerCase();

  return (
    <>
      <button
        type="button"
        className={cn(
          "group space-2 mr-2 ml-2 flex w-[255px] items-center justify-between gap-2 rounded-lg px-4 py-2 text-base text-gray-900 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-900",
          expand ? "bg-gray-100 dark:bg-gray-700" : "hover:bg-gray-100 dark:hover:bg-gray-700",
        )}
        aria-controls={id}
        onClick={() => setExpand(!expand)}
      >
        {icon}
        <span className="flex-0 text-left whitespace-nowrap">{name}</span>
        <svg
          className={cn("h-6 w-6", expand ? "rotate-180 transform" : "")}
          fill="currentColor"
          viewBox="0 0 20 20"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fillRule="evenodd"
            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
            clipRule="evenodd"
          ></path>
        </svg>
      </button>
      <ul id={id} className={cn("space-y-2 py-2", expand ? "block" : "hidden")}>
        {items.map((item) => (
          <div key={item.to}>
            <MenuItemLink {...item} active={active} className="pl-6" />
          </div>
        ))}
      </ul>
    </>
  );
}

function ToggleSidebar({
  isOpen,
  toggle,
  ref,
}: {
  isOpen: boolean;
  toggle: () => void;
  ref: Ref<HTMLButtonElement>;
}) {
  return (
    <button
      ref={ref}
      aria-expanded={isOpen}
      aria-controls="sidebar"
      className="cursor-pointer rounded p-2 text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus:bg-gray-100 focus:ring-2 focus:ring-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white dark:focus:bg-gray-700 dark:focus:ring-gray-700 print:hidden"
      onClick={toggle}
    >
      {!isOpen && <HiMenuAlt1 aria-label="Open side menu" className="size-6" />}
      {isOpen && <MdClose aria-label="Close side menu" className="size-6" />}
    </button>
  );
}

const widths = {
  // Matches the list and grid pages.
  wide: {
    box: "max-w-sm md:max-w-3xl lg:max-w-5xl",
    inset: "px-3 lg:px-5 lg:pl-3",
  },
  // Matches the body text of articles, scribbles, courses and other reading pages.
  // From md up, the negative margins pull the menu and theme icons out by
  // their buttons' padding, so the icons line up with the edges of the text.
  narrow: {
    box: "max-w-sm md:max-w-3xl",
    inset: "px-3 md:-mr-4.5 md:-ml-2 md:px-0",
  },
};

export type HeaderWidth = keyof typeof widths;

export function Header({ width = "wide" }: { width?: HeaderWidth }) {
  // Known on the server too, so the current page is highlighted in the prerendered HTML.
  const active = usePathname();
  const sidebar = typeof window !== "undefined" && localStorage.getItem("sidebar");
  const [isSidebarOpen, setIsSidebarOpen] = useState(sidebar === "open");
  const { mode, toggleMode } = useThemeMode();

  const toggleSidebarState = () => {
    const newState = !isSidebarOpen;
    setIsSidebarOpen(newState);
    localStorage.setItem("sidebar", newState ? "open" : "closed");
  };

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const sidebarRef = useClickOutside<HTMLElement>((event) => {
    // The menu button toggles the sidebar itself.
    if (!isSidebarOpen || menuButtonRef.current?.contains(event.target as Node)) return;
    setIsSidebarOpen(false);
    localStorage.setItem("sidebar", "closed");
  });

  // The sidebar fills the gutter from the left edge of the screen up to the menu button.
  useLayoutEffect(() => {
    const fitToMenuButton = () => {
      const left = menuButtonRef.current?.getBoundingClientRect().left ?? 0;
      sidebarRef.current?.style.setProperty("--sidebar-gutter", `${left}px`);
    };
    fitToMenuButton();
    window.addEventListener("resize", fitToMenuButton);
    return () => window.removeEventListener("resize", fitToMenuButton);
  }, [sidebarRef, width]);

  return (
    <>
      <nav className="fixed z-100 w-full border-b border-gray-200/50 bg-white backdrop-blur-2xl dark:border-gray-700 dark:bg-gray-800/50 print:hidden">
        <div className={cn("mx-auto", widths[width].box)}>
          <div className={cn("py-3", widths[width].inset)}>
            <div className="flex items-center justify-between">
              <div className="flex items-center justify-start">
                <ToggleSidebar
                  ref={menuButtonRef}
                  isOpen={isSidebarOpen}
                  toggle={toggleSidebarState}
                />
                <Link href="/" className="ml-2 flex md:mr-4">
                  <span className="hidden self-center text-lg font-light whitespace-nowrap text-gray-900 sm:block sm:text-xl dark:text-white print:text-black">
                    {`{ `} curious <strong className="font-bold">programmer</strong> {` }`}
                  </span>
                  <span className="block text-3xl font-black sm:hidden">{"{ }"}</span>
                </Link>
              </div>
              <div className="flex items-center gap-2 print:hidden">
                <Search />
                <button
                  className="mr-2 rounded-lg p-2.5 text-lg text-gray-500 hover:bg-gray-100 focus:ring-4 focus:ring-gray-200 focus:outline-none dark:text-gray-400 dark:hover:bg-gray-700 dark:focus:ring-gray-700"
                  onClick={toggleMode}
                >
                  <span className="sr-only">Toggle theme</span>
                  {mode === "dark" && <FaSun />}
                  {mode !== "dark" && <FaMoon />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>
      {/* Always rendered so it can slide in and out; inert while closed. */}
      <aside
        ref={sidebarRef}
        id="sidebar"
        aria-label="Sidebar"
        inert={!isSidebarOpen}
        className={cn(
          "fixed top-18 bottom-0 left-0 z-50 flex w-[max(18rem,var(--sidebar-gutter,0px))] max-w-full flex-col overflow-hidden border-r border-gray-200 bg-white/50 pt-10 font-normal backdrop-blur-2xl transition-transform duration-300 ease-out motion-reduce:transition-none dark:border-gray-700 dark:bg-gray-800/50 print:hidden",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="scrollbar scrollbar-w-2 scrollbar-thumb-rounded-[0.1667rem] scrollbar-thumb-slate-200 scrollbar-track-gray-400 dark:scrollbar-thumb-slate-900 dark:scrollbar-track-gray-800 flex flex-1 flex-col overflow-y-auto pb-10">
          {/* The items keep their width and sit at the right, next to the page. */}
          <ul className="ml-auto w-72 space-y-2 px-2 pb-2">
            {sidebarItems.map(({ items = [], ...rest }) => {
              return (
                <li key={rest.name} className="relative">
                  {items.length === 0 && (
                    <MenuItemLink {...rest} active={active} to={rest.to ?? ""} includeSubpages />
                  )}
                  {items.length > 0 && <MenuItemDropdown {...rest} active={active} items={items} />}
                </li>
              );
            })}
          </ul>
          <div className="mt-1 border-t border-b border-gray-200 bg-white py-4 dark:border-gray-700 dark:bg-gray-800">
            <div className="ml-auto w-72">
              <MenuItemLink
                active={active}
                to="https://github.com/cbillowes/curious-programmer-mercury"
                name="Source Code"
                icon={<FaCode />}
              />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
