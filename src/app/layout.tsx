import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "⌥ md — editor de notas",
  description: "Aplicación de notas con Markdown y búsqueda inteligente",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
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
      </body>
    </html>
  );
}
