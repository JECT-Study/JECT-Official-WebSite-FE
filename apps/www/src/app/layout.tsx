import "@/styles/globals.css";

import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";

import { Footer } from "@/components/footer";
import { GlobalNavigationBar } from "@/components/gnb";
import { HideOnMaintenance } from "@/components/layout";
import {
  BASE_OPEN_GRAPH,
  BASE_TWITTER,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/constants/metadata";
import { THEME_STORAGE_KEY } from "@/constants/theme";
import { d2Coding, pretendard } from "@/styles/fonts";
import { cn } from "@/utils/cn";

import { Providers } from "./providers";

// 하이드레이션 전에 테마를 적용해 첫 페인트 이후 색상이 바뀌는 것을 방지한다.
const THEME_SCRIPT = `
try {
  const stored = localStorage.getItem("${THEME_STORAGE_KEY}");
  const theme =
    stored === "light" || stored === "dark"
      ? stored
      : window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
  document.documentElement.setAttribute("data-theme", theme);
} catch {
  document.documentElement.setAttribute("data-theme", "light");
}
`;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: BASE_OPEN_GRAPH,
  twitter: BASE_TWITTER,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" className={cn(pretendard.variable, d2Coding.variable)} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <Providers>
          <HideOnMaintenance>
            <GlobalNavigationBar />
          </HideOnMaintenance>
          <main className="min-h-dvh bg-surface-standard">{children}</main>
          <HideOnMaintenance>
            <Footer />
          </HideOnMaintenance>
        </Providers>
      </body>
    </html>
  );
}
