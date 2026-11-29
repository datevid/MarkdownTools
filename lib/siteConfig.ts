/**
 * Central site configuration, URL helpers, and shared navigation links
 * used across metadata, sitemap, robots, JSON-LD, and layout components.
 */

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://markdown-tools.vercel.app'
).replace(/\/+$/, '');

export const SITE_NAME = 'Markdown Tools';

export const SITE_TAGLINE =
  'Editor Markdown Online Gratis con Vista Previa, Mermaid, KaTeX y Fusión de Archivos';

export const AUTHOR_INFO = {
  name: 'David León Vilca',
  role: 'Software Developer & Technical Author',
  linkedin: 'https://www.linkedin.com/in/datevid/',
  github: 'https://github.com/datevid',
  email: 'contacto@markdown-tools.dev',
} as const;

export const NAV_LINKS = [
  { href: '/', label: 'Editor' },
  { href: '/herramientas', label: 'Herramientas' },
  { href: '/markdown-a-pdf', label: 'MD a PDF' },
  { href: '/unir-archivos-markdown', label: 'Unir MD' },
  { href: '/guia-markdown-mermaid-katex', label: 'Guía Técnica' },
  { href: '/sobre-nosotros', label: 'Sobre Nosotros' },
  { href: '/contacto', label: 'Contacto' },
] as const;

export interface ToolLinkItem {
  href: string;
  title: string;
  shortTitle: string;
  desc: string;
  category: 'Conversores' | 'Productividad y Edición' | 'Gestión Multi-Archivo y Presentación';
}

export const TOOL_LINKS: ReadonlyArray<ToolLinkItem> = [
  {
    href: '/generador-tablas-markdown',
    title: 'Generador de Tablas Markdown',
    shortTitle: 'Tablas Markdown',
    desc: 'Crea y edita tablas GFM visualmente o pega celdas desde Excel, Google Sheets y CSV.',
    category: 'Productividad y Edición',
  },
  {
    href: '/word-a-markdown',
    title: 'Convertir Word (.docx) a Markdown',
    shortTitle: 'Word a Markdown',
    desc: 'Transforma documentos de Microsoft Word (.docx) en Markdown limpio listo para GitHub o IA.',
    category: 'Conversores',
  },
  {
    href: '/html-a-markdown',
    title: 'Convertir HTML y Texto Enriquecido a Markdown',
    shortTitle: 'HTML a Markdown',
    desc: 'Pega desde Notion, Google Docs, Word o páginas web y obtén Markdown GFM limpio al instante.',
    category: 'Conversores',
  },
  {
    href: '/markdown-a-word',
    title: 'Convertir Markdown a Word (.docx)',
    shortTitle: 'Markdown a Word',
    desc: 'Exporta documentos Markdown a archivos nativos .docx editables con estilos y tablas.',
    category: 'Conversores',
  },
  {
    href: '/markdown-a-pdf',
    title: 'Convertir Markdown a PDF',
    shortTitle: 'Markdown a PDF',
    desc: 'Exporta a PDF con soporte KaTeX, diagramas Mermaid y saltos de página editoriales.',
    category: 'Conversores',
  },
  {
    href: '/comparar-markdown',
    title: 'Comparar Markdown (Diff)',
    shortTitle: 'Comparar (Diff)',
    desc: 'Audita diferencias entre dos versiones de un documento Markdown línea por línea o por palabra.',
    category: 'Productividad y Edición',
  },
  {
    href: '/dividir-markdown',
    title: 'Dividir Markdown (Splitter)',
    shortTitle: 'Dividir Markdown',
    desc: 'Separa documentos extensos por encabezados (# H1, ## H2) o --- y descárgalos en ZIP.',
    category: 'Gestión Multi-Archivo y Presentación',
  },
  {
    href: '/unir-archivos-markdown',
    title: 'Unir Archivos Markdown (Binding)',
    shortTitle: 'Unir Markdown',
    desc: 'Combina múltiples archivos .md en un documento maestro con Binding Tool y drag-and-drop.',
    category: 'Gestión Multi-Archivo y Presentación',
  },
  {
    href: '/markdown-a-presentacion',
    title: 'Markdown a Presentación (Slides)',
    shortTitle: 'Presentación (Slides)',
    desc: 'Convierte Markdown separado por --- en diapositivas a pantalla completa y HTML autónomo.',
    category: 'Gestión Multi-Archivo y Presentación',
  },
  {
    href: '/guia-markdown-mermaid-katex',
    title: 'Guía de Sintaxis, Mermaid y KaTeX',
    shortTitle: 'Guía Técnica',
    desc: 'Manual completo de GitHub Flavored Markdown, callouts, diagramas Mermaid y fórmulas KaTeX.',
    category: 'Productividad y Edición',
  },
] as const;

export function absoluteUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}
