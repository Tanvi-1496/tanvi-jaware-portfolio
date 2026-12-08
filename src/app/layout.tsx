import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { site } from "@/lib/content";
import { siteUrl } from "@/lib/format";
import { themeScript } from "@/components/ui/ThemeToggle";

const description = `${site.name}: ${site.headline}. ${site.intro}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${site.name}: DevOps & Cloud Engineer`, template: `%s · ${site.name}` },
  description,
  applicationName: `${site.name} Portfolio`,
  authors: [{ name: site.name, url: site.socials.linkedin.url }],
  creator: site.name,
  keywords: ["Tanvi Jaware", "DevOps Engineer", "Cloud Engineer", "Platform Engineering", "CI/CD", "Terraform", "Kubernetes", "Docker", "Prometheus", "Grafana", "DevSecOps", "Full-Stack Developer", "Android Developer", "Mumbai", "Portfolio"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    siteName: `${site.name} Portfolio`,
    title: `${site.name}: ${site.headline}`,
    description: site.intro,
    locale: "en_GB",
    firstName: "Tanvi",
    lastName: "Jaware",
  },
  twitter: { card: "summary_large_image", title: `${site.name}: ${site.headline}`, description: site.intro },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#070b1a" },
    { media: "(prefers-color-scheme: light)", color: "#f6f4fb" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <div className="page-bg" aria-hidden />
        {children}
      </body>
    </html>
  );
}
