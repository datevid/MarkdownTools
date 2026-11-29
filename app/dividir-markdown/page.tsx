import type { Metadata } from 'next';
import { ToolPageShell } from '@/components/tools/ToolPageShell';
import MarkdownSplitterTool from '@/components/tools/MarkdownSplitterTool';
import { SITE_NAME, absoluteUrl } from '@/lib/siteConfig';

export const metadata: Metadata = {
    title: 'Dividir Archivo Markdown Online (Splitter) — Separar por Capítulos en ZIP',
    description:
        'Divide un archivo Markdown grande en múltiples capítulos por encabezados (# H1, ## H2, ### H3) o separadores (---). Descarga todo en ZIP o cárgalo al editor.',
    alternates: { canonical: '/dividir-markdown' },
    openGraph: {
        title: `Dividir Archivo Markdown Online (Splitter) | ${SITE_NAME}`,
        description:
            'Separa documentos Markdown extensos en capítulos numerados y descárgalos en un archivo ZIP.',
        url: absoluteUrl('/dividir-markdown'),
        type: 'website',
    },
};

export default function DividirMarkdownPage() {
    return (
        <ToolPageShell
            slug="/dividir-markdown"
            breadcrumbLabel="Dividir Markdown (Splitter)"
            title="Dividir Archivos Markdown por Capítulos (Splitter)"
            subtitle="El complemento inverso de Binding Tool: divide documentos .md extensos automáticamente por encabezados (# H1, ## H2, ### H3) o separadores (---) y descárgalos en ZIP."
            appName="Divisor de Markdown (Splitter)"
            appDescription="Divide archivos Markdown grandes en múltiples capítulos numerados listos para descargar en ZIP o editar."
            highlights={[
                {
                    title: 'Corte inteligente que respeta bloques de código',
                    description:
                        'Ignora los # o --- que estén dentro de bloques ```code``` para evitar cortes falsos en ejemplos técnicos.',
                },
                {
                    title: 'Descarga masiva en .zip',
                    description:
                        'Genera nombres limpios y numerados (01-introduccion.md, 02-arquitectura.md...) y empacalos en un archivo ZIP en un clic.',
                },
                {
                    title: 'Sinergia directa con The Binder',
                    description:
                        'Carga todos los capítulos generados directamente al espacio de trabajo del editor para reordenarlos o editarlos por separado.',
                },
            ]}
            faqs={[
                {
                    q: '¿Cómo dividir un archivo Markdown muy grande (> 2 MB)?',
                    a: 'Sube tu archivo .md usando el botón "Subir .md", selecciona el criterio de corte (por ejemplo ## H2) y pulsa "Descargar ZIP" o "Cargar todos al Editor".',
                },
                {
                    q: '¿Qué pasa si hay comentarios con # dentro de bloques de código Python o Bash?',
                    a: 'El divisor detecta bloques cercados (``` y ~~~) y nunca divide un archivo por líneas dentro de un bloque de código.',
                },
                {
                    q: '¿Puedo volver a unir los capítulos después de editarlos?',
                    a: 'Sí. Una vez cargados en el editor, puedes usar The Binder o Binding Tool para compilarlos de nuevo en un documento maestro.',
                },
            ]}
        >
            <MarkdownSplitterTool />
        </ToolPageShell>
    );
}
