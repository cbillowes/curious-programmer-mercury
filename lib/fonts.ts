import { Fira_Code, Open_Sans } from "next/font/google";

/** Body text. */
export const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
});

/** Code. */
export const firaCode = Fira_Code({
  variable: "--font-fira-code",
  subsets: ["latin"],
});

/** The font variables to set on `<body>`. */
export const fontVariables = `${openSans.variable} ${firaCode.variable}`;
