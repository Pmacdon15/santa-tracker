import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fredoka";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://santa.patmac.ca"),
  title: "Santa Tracker 🎅 Where's Santa right now?",
  description:
    "Track Santa's sleigh live on Christmas Eve, count down to takeoff, and see exactly when he'll reach your town.",
  applicationName: "Santa Tracker",
  appleWebApp: {
    capable: true,
    title: "Santa Tracker",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    title: "Santa Tracker 🎅",
    description: "Follow Santa live and see when he'll reach your town!",
    url: "https://santa.patmac.ca",
    siteName: "Santa Tracker",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b3a2a",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
