import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { SkalaWeb } from "@/components/skala-web";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: { default: "FatiCare", template: "%s · FatiCare" },
  description:
    "FatiCare: pendamping digital untuk memahami dan mengelola rasa lelah (fatigue) selama kemoterapi.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${jakarta.variable} antialiased`}>
      <body className="bg-latar font-sans text-ink">
        <SkalaWeb />
        {children}
      </body>
    </html>
  );
}
