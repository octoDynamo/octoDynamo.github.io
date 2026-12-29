import { Atkinson_Hyperlegible, Jersey_15, VT323 } from "next/font/google";

const heading = Jersey_15({ variable: "--f-pixel", weight: "400", subsets: ["latin", "latin-ext"] });
const body = Atkinson_Hyperlegible({ variable: "--f-body", weight: ["400", "700"], subsets: ["latin"] });
const till = VT323({ variable: "--f-till", weight: "400", subsets: ["latin"] });

export const fonts = `${heading.variable} ${body.variable} ${till.variable}`;
