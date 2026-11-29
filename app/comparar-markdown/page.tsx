import type { Metadata } from 'next';
import { ToolPageShell } from '@/components/tools/ToolPageShell';
import MarkdownDiffTool from '@/components/tools/MarkdownDiffTool';
import { SITE_NAME, absoluteUrl } from '@/lib/siteConfig';

export const metadata: Metadata = {
    title: 'Comparar Markdown Online (Diff) — Ver Cambios entre Versiones',
    description:
        'Compara dos versiones de un documento Markdown (.md) línea por línea o palabra por palabra. Ideal para revisar cambios de IA, documentación técnica y READMEs.',
    alternates: { canonical: '/comparar-markdown' },
    openGraph: {
        title: `Comparar Markdown Online (Diff) | ${SITE_NAME}`,
        description:
            'Herramienta visual Diff para auditar diferencias entre dos archivos Markdown sin subir datos.',
        url: absoluteUrl('/comparar-markdown'),
        type: 'website',
    },
};

export default function CompararMarkdownPage() {
    return (
        <ToolPageShell
            slug="/comparar-markdown"
            breadcrumbLabel="Comparar Markdown (Diff)"
            title="Comparador y Diff de Markdown Online"
            subtitle="Compara dos versiones de cualquier documento Markdown línea por línea o palabra por palabra. Perfecto para auditar ediciones de equipos o revisiones hechas con IA."
            appName="Comparador Diff de Markdown"
            appDescription="Compara dos archivos Markdown en el navegador mostrando añadidos, eliminaciones y patch unificado."
            highlights={[
                {
                    title: 'Comparación por líneas o palabras',
                    description:
                        'Alterna entre vista por líneas (ideal para changelogs y PRs) o por palabras para revisar cambios sutiles en prosa.',
                },
                {
                    title: 'Ignorar espacios en blanco',
                    description:
                        'Filtra diferencias triviales de indentación o espacios finales para concentrarte solo en los cambios de contenido real.',
                },
                {
                    title: 'Copiar patch unificado',
                    description:
                        'Exporta las diferencias en formato unificado (+ / -) listo para compartir en issues o revisiones técnicas.',
                },
            ]}
            faqs={[
                {
                    q: '¿Puedo cargar dos archivos .md locales para compararlos?',
                    a: 'Sí. Ambos paneles incluyen un botón "Cargar .md" para importar archivos directamente desde tu computadora.',
                },
                {
                    q: '¿Para qué sirve comparar Markdown si ya uso Git?',
                    a: 'Es ideal cuando recibes un texto reescrito por ChatGPT, Claude o un colaborador fuera de Git y necesitas auditar en segundos qué cambió exactamente.',
                },
                {
                    q: '¿Mis documentos se guardan o envían a algún servidor?',
                    a: 'No. La comparación se ejecuta 100% localmente en tu navegador.',
                },
            ]}
        >
            <MarkdownDiffTool />
        </ToolPageShell>
    );
}
