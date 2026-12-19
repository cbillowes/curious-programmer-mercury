import { IconType } from "react-icons";
import {
  FaApple,
  FaBriefcase,
  FaCode,
  FaGraduationCap,
  FaLinux,
  FaMicrophone,
  FaNewspaper,
  FaPodcast,
  FaQuoteLeft,
  FaWindows,
} from "react-icons/fa6";

/** The timeline filter that shows every category. */
export const ALL = "All";

type CategoryStyle = {
  icon: IconType;
  /** What one entry of the category is called. */
  label: string;
  /** The filter chip when selected. */
  active: string;
  /** The filter chip's hover and focus colours when not selected. */
  idle: string;
  /** The category's dot on the timeline and its badge on an entry's page. */
  dot: string;
  /** The category's name on an entry's page, and its links. */
  text: string;
  /** Text that takes the category's colour on hover. */
  hoverText: string;
  /** Text that takes the category's colour when its `group` is hovered. */
  groupHoverText: string;
  /** A border in the category's colour, for leads and quotes. */
  border: string;
  /** A border that takes the category's colour on hover. */
  hoverBorder: string;
};

const categoryStyles: Record<string, CategoryStyle> = {
  [ALL]: {
    icon: FaBriefcase,
    label: "Resume",
    active: "border-indigo-600 bg-indigo-600 text-white",
    idle: "hover:border-indigo-500 hover:text-indigo-600 focus-visible:ring-indigo-500/30 dark:hover:text-indigo-400",
    dot: "bg-indigo-600",
    text: "text-indigo-700 dark:text-indigo-400",
    hoverText: "hover:text-indigo-700 dark:hover:text-indigo-400",
    groupHoverText: "group-hover:text-indigo-700 dark:group-hover:text-indigo-400",
    border: "border-indigo-600",
    hoverBorder: "hover:border-indigo-500",
  },
  Career: {
    icon: FaBriefcase,
    label: "Career",
    active: "border-orange-600 bg-orange-600 text-white",
    idle: "hover:border-orange-500 hover:text-orange-600 focus-visible:ring-orange-500/30 dark:hover:text-orange-400",
    dot: "bg-orange-600",
    text: "text-orange-700 dark:text-orange-400",
    hoverText: "hover:text-orange-700 dark:hover:text-orange-400",
    groupHoverText: "group-hover:text-orange-700 dark:group-hover:text-orange-400",
    border: "border-orange-600",
    hoverBorder: "hover:border-orange-500",
  },
  Education: {
    icon: FaGraduationCap,
    label: "Qualification",
    active: "border-pink-600 bg-pink-600 text-white",
    idle: "hover:border-pink-500 hover:text-pink-600 focus-visible:ring-pink-500/30 dark:hover:text-pink-400",
    dot: "bg-pink-600",
    text: "text-pink-700 dark:text-pink-400",
    hoverText: "hover:text-pink-700 dark:hover:text-pink-400",
    groupHoverText: "group-hover:text-pink-700 dark:group-hover:text-pink-400",
    border: "border-pink-600",
    hoverBorder: "hover:border-pink-500",
  },
  Project: {
    icon: FaCode,
    label: "Project",
    active: "border-purple-600 bg-purple-600 text-white",
    idle: "hover:border-purple-500 hover:text-purple-600 focus-visible:ring-purple-500/30 dark:hover:text-purple-400",
    dot: "bg-purple-600",
    text: "text-purple-700 dark:text-purple-400",
    hoverText: "hover:text-purple-700 dark:hover:text-purple-400",
    groupHoverText: "group-hover:text-purple-700 dark:group-hover:text-purple-400",
    border: "border-purple-600",
    hoverBorder: "hover:border-purple-500",
  },
  Talk: {
    icon: FaMicrophone,
    label: "Talk",
    active: "border-teal-600 bg-teal-600 text-white",
    idle: "hover:border-teal-500 hover:text-teal-600 focus-visible:ring-teal-500/30 dark:hover:text-teal-400",
    dot: "bg-teal-600",
    text: "text-teal-700 dark:text-teal-400",
    hoverText: "hover:text-teal-700 dark:hover:text-teal-400",
    groupHoverText: "group-hover:text-teal-700 dark:group-hover:text-teal-400",
    border: "border-teal-600",
    hoverBorder: "hover:border-teal-500",
  },
  Podcast: {
    icon: FaPodcast,
    label: "Podcast",
    active: "border-blue-600 bg-blue-600 text-white",
    idle: "hover:border-blue-500 hover:text-blue-600 focus-visible:ring-blue-500/30 dark:hover:text-blue-400",
    dot: "bg-blue-600",
    text: "text-blue-700 dark:text-blue-400",
    hoverText: "hover:text-blue-700 dark:hover:text-blue-400",
    groupHoverText: "group-hover:text-blue-700 dark:group-hover:text-blue-400",
    border: "border-blue-600",
    hoverBorder: "hover:border-blue-500",
  },
  Publication: {
    icon: FaNewspaper,
    label: "Publication",
    active: "border-yellow-300 bg-yellow-300 text-yellow-900",
    idle: "hover:border-yellow-400 hover:text-yellow-700 focus-visible:ring-yellow-400/30 dark:hover:text-yellow-300",
    dot: "bg-yellow-300 text-yellow-900",
    text: "text-yellow-700 dark:text-yellow-300",
    hoverText: "hover:text-yellow-700 dark:hover:text-yellow-300",
    groupHoverText: "group-hover:text-yellow-700 dark:group-hover:text-yellow-300",
    border: "border-yellow-400",
    hoverBorder: "hover:border-yellow-400",
  },
  Testimonial: {
    icon: FaQuoteLeft,
    label: "Testimonial",
    active: "border-green-600 bg-green-600 text-white",
    idle: "hover:border-green-500 hover:text-green-600 focus-visible:ring-green-500/30 dark:hover:text-green-400",
    dot: "bg-green-600",
    text: "text-green-700 dark:text-green-400",
    hoverText: "hover:text-green-700 dark:hover:text-green-400",
    groupHoverText: "group-hover:text-green-700 dark:group-hover:text-green-400",
    border: "border-green-600",
    hoverBorder: "hover:border-green-500",
  },
};

export function getCategoryStyle(category: string) {
  return categoryStyles[category] ?? categoryStyles.Career;
}

const osIcons: Record<string, { icon: IconType; name: string }> = {
  windows: { icon: FaWindows, name: "Windows" },
  macOS: { icon: FaApple, name: "macOS" },
  linux: { icon: FaLinux, name: "Linux" },
};

export function getOs(os?: string) {
  return os ? osIcons[os] : undefined;
}
