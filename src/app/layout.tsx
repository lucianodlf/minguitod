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
        {/* Pre-inicializar tema antes del render para evitar flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var db = indexedDB.open('notes-app-db', 1);
                  db.onsuccess = function(e) {
                    var database = e.target.result;
                    if (!database.objectStoreNames.contains('settings')) return;
                    var tx = database.transaction('settings', 'readonly');
                    var req = tx.objectStore('settings').get('app-settings');
                    req.onsuccess = function(e) {
                      if (e.target.result && e.target.result.theme === 'dark') {
                        document.documentElement.classList.add('dark');
                      }
                    };
                  };
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
