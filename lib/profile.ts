import { IconType } from "react-icons";
import { FaGithub, FaGlobe, FaLinkedin } from "react-icons/fa6";

import { CAREER_START_YEAR } from "@/lib/resume";

/** What the resume page and its PDF both say about me. */
export const PROFILE_NAME = "Clarice Bouwer";

export const PROFILE_HEADLINE =
  "Senior Software Engineer at Arity Craft Limited · Grand Baie, Mauritius · Remote";

export const PROFILE_CONTACTS: { href: string; label: string; icon: IconType }[] = [
  { href: "https://curiousprogrammer.dev", label: "curiousprogrammer.dev", icon: FaGlobe },
  { href: "https://github.com/cbillowes", label: "github.com/cbillowes", icon: FaGithub },
  { href: "https://linkedin.com/in/cbouwer", label: "linkedin.com/in/cbouwer", icon: FaLinkedin },
];

export function getYearsOfExperience() {
  return new Date().getFullYear() - CAREER_START_YEAR;
}

/** The profile, a string per paragraph. */
export function getProfileSummary() {
  return [
    `A seasoned polyglot full-stack software engineer specializing in web development with ${getYearsOfExperience()} years of experience delivering digital solutions across industries such as media, event registration, cloud, virtualization, and InsureTech.`,
    "Recently co-led a remote team of 15 at Cloudsure Limited and Simply Financial Services, building a next-generation digital life insurance platform on a Clojure-based Polylith architecture spanning more than 15 repositories.",
    "Proven track record highlights innovation, systems thinking, and empathetic leadership in guiding high-performing teams. Dedicated to writing elegant code, fostering strong development practices, and creating exceptional user experiences.",
  ];
}
