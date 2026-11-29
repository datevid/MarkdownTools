import type { Metadata } from 'next';
import { ToolPageShell } from '@/components/tools/ToolPageShell';
import TableGeneratorTool from '@/components/tools/TableGeneratorTool';
import { SITE_NAME, absoluteUrl } from '@/lib/siteConfig';

export const metadata: Metadata = {
    title: 'Generador de Tablas Markdown Online — Excel y CSV a Markdown',
    description:
        'Crea y edita tablas Markdown (GFM) visualmente como una hoja de cálculo. Pega celdas desde Excel, Google Sheets o CSV, alinea columnas y copia el código Markdown limpio.',
    alternates: { canonical: '/generador-tablas-markdown' },
    openGraph: {
        title: `Generador de Tablas Markdown Online | ${SITE_NAME}`,
        description:
            'Editor visual de tablas Markdown con importación instantánea desde Excel, Google Sheets y CSV.',
        url: absoluteUrl('/generador-tablas-markdown'),
        type: 'website',
    },
};

export default function GeneradorTablasPage() {
    return (
        <ToolPageShell
            slug="/generador-tablas-markdown"
            breadcrumbLabel="Generador de Tablas Markdown"
            title="Generador y Editor Visual de Tablas Markdown"
            subtitle="Edita celdas como en una hoja de cálculo, pega datos directamente desde Excel, Google Sheets o CSV y obtén código GitHub Flavored Markdown perfectamente alineado."
            appName="Generador de Tablas Markdown"
            appDescription="Herramienta visual online para crear, alinear e importar tablas GitHub Flavored Markdown desde Excel o CSV."
            highlights={[
                {
                    title: 'Pegado directo desde Excel y Sheets',
                    description:
                        'Detecta automáticamente tabulaciones, comas y punto y coma para transformar cualquier rango copiado en una tabla Markdown válida.',
                },
                {
                    title: 'Alineación por columna',
                    description:
                        'Alterna entre alineación izquierda, centrada o derecha en cada columna con un clic sin memorizar la sintaxis de dos puntos.',
                },
                {
                    title: 'Integrado con el Editor',
                    description:
                        'Envía la tabla generada directamente al editor principal de Markdown Tools o descárgala como archivo .md.',
                },
            ]}
            faqs={[
                {
                    q: '¿Cómo convertir una tabla de Excel o Google Sheets a Markdown?',
                    a: 'Copia las celdas en Excel o Google Sheets, haz clic en "Pegar desde Excel / CSV", pega el contenido y pulsa "Convertir a tabla". El código GFM se generará al instante.',
                },
                {
                    q: '¿El código generado es compatible con GitHub, GitLab y Notion?',
                    a: 'Sí. Genera tablas estándar de GitHub Flavored Markdown (GFM) con escape automático de barras verticales (|) y columnas alineadas.',
                },
                {
                    q: '¿Los datos de mis tablas se suben a algún servidor?',
                    a: 'No. Todo el procesamiento ocurre localmente en tu navegador.',
                },
            ]}
        >
            <TableGeneratorTool />
        </ToolPageShell>
    );
}
