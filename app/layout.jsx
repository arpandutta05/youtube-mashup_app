import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
export const metadata = {
  title: "YouTube Mashup Studio • Mix. Beat. Create.",
  description:
    "Mix YouTube decks with synthesized drums, live effects and a beat sequencer.",
  referrer: "strict-origin-when-cross-origin",
};
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  );
}
