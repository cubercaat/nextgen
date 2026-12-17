import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";
import { getLocale } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: { default: "NEXTGEN — Kelajaging uchun barcha imkoniyatlar", template: "%s · NEXTGEN" },
  description: "Imkoniyatlar, amaliy ko'nikmalar, yo'l xaritalari, startap loyihalar va ochiq tadqiqotlar — O'zbekiston yoshlari uchun bitta bepul platformada.",
  icons: { icon: "/favicon.svg" },
};
export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={GeistSans.variable}>
      <body style={{ fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui" }}>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
