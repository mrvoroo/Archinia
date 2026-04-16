import type { Metadata } from "next";
import localFont from "next/font/local";
import { Cairo, Syne } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { SetLocaleAttributes } from "@/components/SetLocaleAttributes";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-arabic",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-logo",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Archfolio | منصة بورتفوليو المعماريين",
  description: "منصة لإنشاء معارض أعمال احترافية للمهندسين المعماريين ومهندسي التخطيط",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="google-adsense-account" content="ca-pub-6451900835203682" />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6451900835203682"
          crossOrigin="anonymous"
        />
        <script
          async
          charSet="UTF-8"
          src="https://web.webpushs.com/js/push/27e72ef152ba2b419fc9dd68a67e1147_1.js"
        />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} ${cairo.variable} ${syne.variable} antialiased bg-background text-foreground`}>
        <AuthProvider>
          <SetLocaleAttributes />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
