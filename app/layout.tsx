import "./globals.css";
import type { ReactNode } from "react";
export const metadata = { title: "AI Travel Planner", description: "Day-by-day trip plans within your rupee budget" };
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body suppressHydrationWarning>{children}</body></html>;
}
