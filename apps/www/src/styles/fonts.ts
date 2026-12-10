import localFont from "next/font/local";

export const pretendard = localFont({
  src: "../assets/fonts/PretendardVariable.woff2",
  weight: "45 920",
  display: "swap",
  variable: "--font-pretendard",
});

export const d2Coding = localFont({
  src: "../assets/fonts/D2Coding.woff2",
  weight: "400",
  display: "swap",
  preload: false,
  variable: "--font-d2coding",
});
