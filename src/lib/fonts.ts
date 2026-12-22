import { Commissioner } from "next/font/google";

/**
 * One family for everything: Commissioner, by the Greek designer Kostas
 * Bartsokas. Its FLAR and VOLM axes turn the plain text face into a flared,
 * inscription-like one, which is what the headings use (see globals.css).
 */
export const commissioner = Commissioner({
  subsets: ["latin"],
  axes: ["FLAR", "VOLM"],
  variable: "--font-commissioner",
  display: "swap",
});
