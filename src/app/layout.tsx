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
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
