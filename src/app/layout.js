import { Suspense } from "react";
import AppNav from "./components/AppNav";
import "./globals.css";

export const metadata = {
  title: "Atmos — Weather & Live Radar",
  description: "A dark atmospheric dashboard for live weather forecasts, radar, and saved cities.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased dark" suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-[#080a0f] text-slate-50 w-full selection:bg-sky-500/30">
        <Suspense fallback={null}>
          <AppNav />
        </Suspense>

        <main className="flex-1 relative md:ml-20 pb-24 md:pb-6 overflow-x-clip">
          {children}
        </main>
      </body>
    </html>
  );
}
