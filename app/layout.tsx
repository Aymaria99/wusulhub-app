import type { Metadata } from "next";
import "./globals.css";
import "goey-toast/styles.css";
import GooeyToasterMount from "@/components/goey-toaster";
import QueryProvider from "@/lib/query/provider";
import { ThemeProvider } from "@/components/theme-provider";
// import Script from "next/script";
import { funnelSans } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "WusulHub",
  description:
    "WusulHub helps creators design Instagram comment automations: when someone comments a keyword, they get your reply and link in a DM, through the official Meta API.",
  keywords: [
    "instagram automation",
    "comment to DM",
    "instagram private replies",
    "social media marketing",
  ],
  metadataBase: new URL("https://app.wusulhub.online"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="apple-mobile-web-app-title" content="WusulHub" />
        {/* {process.env.NODE_ENV === "development" && (
          <Script
            src="//unpkg.com/react-scan/dist/auto.global.js"
            crossOrigin="anonymous"
            strategy="beforeInteractive"
          />
        )} */}
      </head>
      <body className={"min-h-full antialiased " + funnelSans.className}>
        <QueryProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem
            disableTransitionOnChange
          >
            {children}
            <GooeyToasterMount />
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
