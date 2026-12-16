import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { QueryProvider } from "@/components/providers/QueryProvider";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SHIV SHAKTI TRAVELS — Every Journey Begins With Trust",
    template: "%s | SHIV SHAKTI TRAVELS",
  },
  description:
    "Discover seamless intercity and Himalayan coach journeys across Dharamshala, Manali, Shimla, Chandigarh, Delhi, Amritsar, McLeod Ganj, and Dalhousie with Shiv Shakti Travels.",
  icons: {
    icon: "/icons/favicon.svg",
  },
  openGraph: {
    title: "SHIV SHAKTI TRAVELS — Premium Bus Booking",
    description:
      "Every Journey Begins With Trust. Interactive POC for premium intercity and Himalayan bus booking.",
    type: "website",
    locale: "en_IN",
    siteName: "SHIV SHAKTI TRAVELS",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-canvas font-sans text-ink antialiased flex flex-col">
        <QueryProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </QueryProvider>
      </body>
    </html>
  );
}
