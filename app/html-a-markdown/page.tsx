import type { Metadata } from 'next';
import { ToolPageShell } from '@/components/tools/ToolPageShell';
import HtmlToMarkdownTool from '@/components/tools/HtmlToMarkdownTool';
import { SITE_NAME, absoluteUrl } from '@/lib/siteConfig';

export const metadata: Metadata = {
    title: 'Convertir HTML y Texto Enriquecido a Markdown Online Gratis',
    description:
        'Convierte código HTML o texto copiado desde Notion, Google Docs, Word o páginas web a Markdown limpio (GFM) al instante y sin servidor.',
    alternates: { canonical: '/html-a-markdown' },
    openGraph: {
        title: `Convertir HTML a Markdown Online | ${SITE_NAME}`,
        description:
            'Pega texto enriquecido o HTML y obtén GitHub Flavored Markdown limpio al instante.',
        url: absoluteUrl('/html-a-markdown'),
        type: 'website',
    },
};

export default function HtmlToMarkdownPage() {
    return (
        <ToolPageShell
            slug="/html-a-markdown"
            breadcrumbLabel="HTML a Markdown"
            title="Convertir HTML y Texto Enriquecido a Markdown"
            subtitle="Pega código HTML o copia directamente contenido desde Google Docs, Notion, Word o cualquier sitio web para obtener Markdown limpio (GFM) al instante."
            appName="Conversor HTML a Markdown"
            appDescription="Convierte HTML y texto enriquecido del portapapeles en Markdown GFM limpio 100% client-side."
            highlights={[
                {
                    title: 'Pegado inteligente (Ctrl+V)',
                    description:
                        'Al pegar texto enriquecido desde el navegador, Notion o Google Docs, extrae automáticamente el HTML subyacente y lo transforma a Markdown.',
                },
                {
                    title: 'Tablas y bloques de código GFM',
                    description:
                        'Convierte tablas HTML, tareas, tachados y bloques <pre><code> en sintaxis GitHub Flavored Markdown limpia y alineada.',
                },
                {
                    title: 'Ideal para flujos de IA',
                    description:
                        'Reduce ruido de etiquetas HTML innecesarias para obtener texto estructurado ideal para documentación o contexto de LLMs.',
                },
            ]}
            faqs={[
                {
                    q: '¿Cómo convertir texto de Google Docs o Notion a Markdown?',
                    a: 'Selecciona y copia tu documento en Google Docs o Notion, haz clic en el cuadro izquierdo y presiona Ctrl+V. La conversión ocurre automáticamente.',
                },
                {
                    q: '¿También funciona si pego código HTML sin formato?',
                    a: 'Sí. Puedes pegar directamente cualquier fragmento o página HTML y el conversor generará el Markdown equivalente en tiempo real.',
                },
                {
                    q: '¿Se envía el contenido copiado a algún servidor?',
                    a: 'Nunca. Toda la conversión ocurre localmente en tu navegador.',
                },
            ]}
        >
            <HtmlToMarkdownTool />
        </ToolPageShell>
    );
}
