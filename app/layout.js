import { Sora, Figtree, Martian_Mono } from "next/font/google";
import "./cinema-system.css";
import "./gallery-viewer.css";
import SmoothScroll from "@/components/SmoothScroll";
import Navbar from "@/components/Navbar";
import PageTransition from "@/components/PageTransition";
import AudioPlayer from "@/components/AudioPlayer";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const martianMono = Martian_Mono({
  variable: "--font-martian-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://tests-two-nu.vercel.app";
const heroImage = "/reveal/krishna.webp";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Krishna Soni — Discord Bots & Gaming Thumbnails",
    template: "%s / Krishna Soni",
  },
  description: "Gaming thumbnails, Discord bots, and Python projects by Krishna Soni in Hyderabad.",
  applicationName: "Krishna Soni Portfolio",
  authors: [{ name: "Krishna Soni" }],
  creator: "Krishna Soni",
  publisher: "Krishna Soni",
  robots: { index: true, follow: true },
  other: {
    "page-type": "software",
    "site-kind": "gaming",
  },
  openGraph: {
    type: "website",
    siteName: "Krishna Soni",
    title: "Krishna Soni — Discord Bots & Gaming Thumbnails",
    description: "Gaming thumbnails, Discord bots, and Python projects by Krishna Soni in Hyderabad.",
    images: [{ url: heroImage, alt: "Krishna with a flute above a turquoise sea" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Krishna Soni — Discord Bots & Gaming Thumbnails",
    description: "Gaming thumbnails, Discord bots, and Python projects by Krishna Soni in Hyderabad.",
    images: [heroImage],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#12191e",
  colorScheme: "dark",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-type="software"
      data-site-kind="gaming"
      data-radius="soft"
      data-buttons="pill"
      data-theme="forest-lime"
      suppressHydrationWarning
      className={`${sora.variable} ${figtree.variable} ${martianMono.variable} h-full antialiased`}
    >
      <body id="top" className="cinema-body">
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <Navbar />
        <SmoothScroll>
          <PageTransition>{children}</PageTransition>
        </SmoothScroll>
        <div className="site-audio">
          <AudioPlayer />
        </div>
      </body>
    </html>
  );
}
