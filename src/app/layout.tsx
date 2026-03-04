import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Notas App - Tu asistente personal de notas",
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
            __html: `(function(){try{if(localStorage.getItem('theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}})();`,
          }}
        />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
