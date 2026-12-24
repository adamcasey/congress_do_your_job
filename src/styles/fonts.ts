import { Instrument_Sans, Lato, Prata } from "next/font/google";

export const freePressFont = Prata({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal"],
});

export const latoFont = Lato({
  subsets: ["latin"],
  weight: ["300", "400", "700"],
  style: ["normal", "italic"],
});

export const editorialFont = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-editorial",
});
