import type { Metadata } from 'next';
import { ToolPageShell } from '@/components/tools/ToolPageShell';
import MarkdownToWordTool from '@/components/tools/MarkdownToWordTool';
import { SITE_NAME, absoluteUrl } from '@/lib/siteConfig';

export const metadata: Metadata = {
    title: 'Convertir Markdown a Word (.docx) Online Gratis',
    description:
        'Exporta archivos Markdown (.md) a documentos nativos de Microsoft Word (.docx) con títulos, tablas, listas, citas y código. 100% gratis y privado en tu navegador.',
    alternates: { canonical: '/markdown-a-word' },
    openGraph: {
        title: `Convertir Markdown a Word (.docx) Online | ${SITE_NAME}`,
        description:
            'Genera archivos .docx reales y editables a partir de Markdown sin subir tus datos a la nube.',
        url: absoluteUrl('/markdown-a-word'),
        type: 'website',
    },
};

export default function MarkdownToWordPage() {
    return (
        <ToolPageShell
            slug="/markdown-a-word"
            breadcrumbLabel="Markdown a Word (.docx)"
            title="Convertir Markdown a Word (.docx) Online"
            subtitle="Transforma tus archivos Markdown (.md) en documentos reales de Microsoft Word (.docx) listos para editar y compartir en entornos corporativos o académicos."
            appName="Conversor Markdown a Word"
            appDescription="Generador 100% client-side de documentos Microsoft Word (.docx) nativos desde Markdown GFM."
            highlights={[
                {
                    title: 'Archivo .docx nativo y editable',
                    description:
                        'Genera un documento Word real con estilos de encabezado, tablas estructuradas, listas, citas y enlaces clicables.',
                },
                {
                    title: 'Selección de tipografía',
                    description:
                        'Elige entre Calibri, Arial o Georgia según el perfil corporativo, técnico o editorial de tu informe.',
                },
                {
                    title: 'Sin marcas de agua ni servidores',
                    description:
                        'El archivo .docx se construye directamente en tu navegador con total confidencialidad.',
                },
            ]}
            faqs={[
                {
                    q: '¿El archivo .docx generado se puede abrir en Google Docs y LibreOffice?',
                    a: 'Sí. Genera un archivo OpenXML (.docx) estándar totalmente compatible con Microsoft Word, Google Docs, Apple Pages y LibreOffice Writer.',
                },
                {
                    q: '¿Se conservan las tablas, listas de tareas y bloques de código?',
                    a: 'Sí. Las tablas GFM se convierten a tablas nativas de Word con cabecera sombreada y los bloques de código usan fuente monoespaciada.',
                },
                {
                    q: '¿También puedo exportar a Word desde el editor principal?',
                    a: 'Sí. En el menú "Exportar" del editor principal encontrarás la opción directa "Descargar Word (.docx)".',
                },
            ]}
        >
            <MarkdownToWordTool />
        </ToolPageShell>
    );
}
