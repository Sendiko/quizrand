import type { Metadata } from "next";
import { MuiProvider } from "@/components/mui-provider";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3001";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "QuizRand",
  title: {
    default: "QuizRand",
    template: "%s | QuizRand",
  },
  description:
    "QuizRand helps you practice with timed exam simulations, clear answer explanations, and steady progress tracking.",
  keywords: ["quiz", "learning", "study", "exam prep", "QuizRand"],
  authors: [{ name: "QuizRand" }],
  icons: {
    icon: "/qzr-icon.svg",
    shortcut: "/qzr-icon.svg",
    apple: "/qzr-icon.svg",
  },
  openGraph: {
    title: "QuizRand",
    description:
      "QuizRand helps you practice with timed exam simulations, clear answer explanations, and steady progress tracking.",
    url: siteUrl,
    siteName: "QuizRand",
    images: [
      {
        url: "/qzr-icon.svg",
        width: 512,
        height: 512,
        alt: "QuizRand icon",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "QuizRand",
    description:
      "QuizRand helps you practice with timed exam simulations, clear answer explanations, and steady progress tracking.",
    images: ["/qzr-icon.svg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <MuiProvider>{children}</MuiProvider>
      </body>
    </html>
  );
}
