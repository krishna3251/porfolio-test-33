import "@fontsource-variable/sora";
import "@fontsource-variable/figtree";
import "@fontsource-variable/martian-mono";
import "./cinema-system.css";
import "./gallery-viewer.css";
import SmoothScroll from "@/components/SmoothScroll";
import Navbar from "@/components/Navbar";
import PageTransition from "@/components/PageTransition";
import AudioPlayer from "@/components/AudioPlayer";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://tests-two-nu.vercel.app";
const heroImage = "/reveal/krishna.webp";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Krishna Soni — AI Applications & Gaming Thumbnails",
    template: "%s / Krishna Soni",
  },
  description: "Explore Krishna Soni’s Discord and YouTube bots, interactive demos and gaming thumbnails. Based in Hyderabad.",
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
    title: "Krishna Soni — AI Applications & Gaming Thumbnails",
    description: "Explore Krishna Soni’s Discord and YouTube bots, interactive demos and gaming thumbnails. Based in Hyderabad.",
    images: [{ url: heroImage, alt: "Krishna with a flute above a turquoise sea" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Krishna Soni — AI Applications & Gaming Thumbnails",
    description: "Explore Krishna Soni’s Discord and YouTube bots, interactive demos and gaming thumbnails. Based in Hyderabad.",
    images: [heroImage],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#10171d",
  colorScheme: "dark",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-type="software"
      data-site-kind="gaming"
      data-radius="soft"
      data-buttons="compact"
      data-theme="ocean"
      suppressHydrationWarning
      className="h-full antialiased"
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
