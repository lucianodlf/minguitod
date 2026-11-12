import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ServiceWorker } from "@/components/ServiceWorker";

export const metadata: Metadata = {
  title: "MinguitoD — papelitos en Markdown",
  description: "Notas rápidas en Markdown, al estilo Keep: checklists, colores, etiquetas y enlaces entre notas. Local-first y offline.",
  applicationName: "MinguitoD",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "MinguitoD", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2ece0" },
    { media: "(prefers-color-scheme: dark)", color: "#15130f" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-AR" suppressHydrationWarning>
      <head>
        {/* Pre-inicializar tema desde localStorage para evitar flash (FOUC) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');
if(t==='dark'||((!t||t==='system')&&matchMedia('(prefers-color-scheme: dark)').matches))
document.documentElement.classList.add('dark')}catch(e){}})();`,
          }}
        />
      </head>
      <body className="antialiased">
        {children}
        <Toaster />
        <ServiceWorker />
      </body>
    </html>
  );
}
