# 📝 App de Notas con Markdown

Una aplicación web moderna para tomar notas en Markdown con búsqueda inteligente y autosave automático. Construida con Next.js 16, React 19, y Tailwind CSS 4.

## ✨ Características del MVP

- ✅ **Editor Markdown**: Editor completo con CodeMirror 6 y vista previa en tiempo real
- ✅ **Autosave**: Guardado automático con debounce (800ms)
- ✅ **Búsqueda Fuzzy**: Búsqueda inteligente con Fuse.js (acceso rápido con `Ctrl+K`)
- ✅ **Vistas Flexibles**: Alterna entre vista de cuadrícula y lista
- ✅ **Modo Oscuro**: Tema claro/oscuro con persistencia
- ✅ **Persistencia Local**: Almacenamiento en IndexedDB (local-first)
- ✅ **Configuración**: Altura máxima de tarjetas personalizable

## 🚀 Inicio Rápido

### Requisitos Previos

- [Bun](https://bun.sh/) instalado
- Node.js 20+ (para compatibilidad)

### Instalación

```bash
# Clonar el repositorio
git clone <tu-repo>
cd <directorio-proyecto>

# Instalar dependencias
bun install

# Iniciar servidor de desarrollo
bun dev
```

La aplicación estará disponible en [http://localhost:3000](http://localhost:3000)

## 📦 Stack Tecnológico

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| Next.js | 16.x | Framework React con App Router |
| React | 19.x | Biblioteca UI |
| TypeScript | 5.9.x | JavaScript con tipos |
| Tailwind CSS | 4.x | Estilos utility-first |
| CodeMirror | 6.x | Editor de código/markdown |
| markdown-it | 14.x | Renderizado de Markdown |
| Fuse.js | 7.x | Búsqueda fuzzy |
| IndexedDB (idb) | 8.x | Persistencia local |
| Zustand | 5.x | Gestión de estado |
| Bun | Latest | Package manager & runtime |

## 🎯 Uso

### Crear una Nota

1. Haz clic en el botón **"+ Nueva nota"**
2. Escribe el título y contenido en Markdown
3. La nota se guarda automáticamente

### Buscar Notas

- Presiona `Ctrl+K` (o `⌘K` en Mac)
- Escribe tu búsqueda
- Usa las flechas ↑↓ para navegar
- Presiona `Enter` para abrir la nota

### Editar una Nota

- Haz clic en cualquier tarjeta de nota
- Edita el contenido
- Alterna entre edición y vista previa
- Cierra el editor (se guarda automáticamente)

### Configuración

- Haz clic en el ícono de configuración ⚙️
- Ajusta la altura máxima de las tarjetas
- Cambia entre modo claro/oscuro

## 📁 Estructura del Proyecto

```
src/
├── app/                    # Next.js App Router
│   ├── page.tsx           # Página principal
│   ├── settings/          # Página de configuración
│   ├── layout.tsx         # Layout raíz
│   └── globals.css        # Estilos globales
├── components/            # Componentes React
│   ├── NoteCard.tsx       # Tarjeta de nota
│   ├── NoteEditor.tsx     # Editor de notas
│   └── SearchModal.tsx    # Modal de búsqueda
└── lib/                   # Utilidades y lógica
    ├── types.ts           # Tipos TypeScript
    ├── db.ts              # Capa de persistencia IndexedDB
    ├── store.ts           # Estado global (Zustand)
    ├── search.ts          # Lógica de búsqueda
    └── markdown.ts        # Utilidades Markdown
```

## 🔧 Comandos Disponibles

```bash
bun dev         # Iniciar servidor de desarrollo
bun build       # Construir para producción
bun start       # Iniciar servidor de producción
bun lint        # Ejecutar ESLint
bun typecheck   # Verificar tipos TypeScript
```

## 🎨 Características de UX

- **Inspirado en Google Keep**: Interfaz familiar y fácil de usar
- **Responsive**: Funciona en desktop, tablet y móvil
- **Atajos de Teclado**: Navegación rápida con teclado
- **Feedback Visual**: Transiciones suaves y estados claros
- **Sin Fricción**: No hay botones de "Guardar", todo es automático

## 🗺️ Roadmap

### Etapa B - Preparación para IA (Próximamente)
- [ ] Estructura de chunks para notas
- [ ] Links entre notas (estilo Obsidian)
- [ ] Tags y categorías
- [ ] Metadata extendida

### Etapa C - IA Básica (Futuro)
- [ ] Pipeline de chunking markdown-aware
- [ ] Generación de embeddings
- [ ] Retrieval básico (RAG)
- [ ] Asistente de IA para consultas

### Etapa D - IA Avanzada (Futuro)
- [ ] RAG avanzado con contexto
- [ ] Sincronización multi-dispositivo
- [ ] Colaboración en tiempo real
- [ ] Integración con modelos IA externos

## 📝 Formato Markdown Soportado

- **Encabezados**: `# H1`, `## H2`, `### H3`, etc.
- **Énfasis**: `*itálica*`, `**negrita**`
- **Listas**: Ordenadas y desordenadas
- **Enlaces**: `[texto](url)`
- **Código**: `` `inline` `` y bloques con ` ``` `
- **Citas**: `> cita`
- **Y más**: Compatible con Obsidian

## 🤝 Contribuir

Este es un proyecto en desarrollo activo. Las contribuciones son bienvenidas:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 🙏 Agradecimientos

- Inspirado en Google Keep y Obsidian
- Construido con tecnologías open source
- Diseñado para desarrollo asistido por IA

---

**Nota**: Este es el MVP (Producto Mínimo Viable). Las características de IA se agregarán en etapas posteriores según la especificación del proyecto.
