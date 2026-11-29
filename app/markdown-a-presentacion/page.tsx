import type { Metadata } from 'next';
import { ToolPageShell } from '@/components/tools/ToolPageShell';
import MarkdownSlidesTool from '@/components/tools/MarkdownSlidesTool';
import { SITE_NAME, absoluteUrl } from '@/lib/siteConfig';

export const metadata: Metadata = {
    title: 'Convertir Markdown a Presentación (Slides) Online Gratis',
    description:
        'Transforma documentos Markdown en presentaciones interactivas separando diapositivas con ---. Modo pantalla completa, navegación por teclado y exportación a HTML autónomo.',
    alternates: { canonical: '/markdown-a-presentacion' },
    openGraph: {
        title: `Markdown a Presentación (Slides) Online | ${SITE_NAME}`,
        description:
            'Crea y proyecta presentaciones técnicas desde Markdown con exportación a HTML interactivo.',
        url: absoluteUrl('/markdown-a-presentacion'),
        type: 'website',
    },
};

export default function MarkdownASlidesPage() {
    return (
        <ToolPageShell
            slug="/markdown-a-presentacion"
            breadcrumbLabel="Markdown a Presentación"
            title="Convertir Markdown a Presentación (Slides)"
            subtitle="Escribe tus diapositivas en texto plano separándolas con ---, elige un tema visual, presenta a pantalla completa o exporta un archivo HTML autónomo."
            appName="Markdown a Presentación (Slides)"
            appDescription="Convierte Markdown separado por --- en presentaciones interactivas con modo pantalla completa y exportación HTML."
            highlights={[
                {
                    title: 'Sintaxis simple con ---',
                    description:
                        'Usa el estándar de presentaciones Markdown (estilo Marp / Reveal.js): cada línea con --- crea una nueva diapositiva.',
                },
                {
                    title: 'Modo pantalla completa y teclado',
                    description:
                        'Navega con las flechas del teclado (← / →) y alterna entre temas Oscuro, Claro o Azul Ejecutivo al instante.',
                },
                {
                    title: 'Exportación a HTML autónomo',
                    description:
                        'Descarga un único archivo .html que funciona sin conexión en cualquier navegador para compartir o proyectar tu charla.',
                },
            ]}
            faqs={[
                {
                    q: '¿Cómo separo una diapositiva de otra?',
                    a: 'Coloca una línea con tres guiones (---) con líneas en blanco arriba y abajo entre el contenido de cada diapositiva.',
                },
                {
                    q: '¿Puedo incluir tablas y bloques de código en las diapositivas?',
                    a: 'Sí. Utiliza el mismo motor Markdown GFM del editor principal, con soporte para tablas, listas, citas y código.',
                },
                {
                    q: '¿Necesito internet para abrir la presentación HTML exportada?',
                    a: 'No. El archivo HTML exportado incluye sus propios estilos y controles de teclado embebidos, por lo que funciona completamente offline.',
                },
            ]}
        >
            <MarkdownSlidesTool />
        </ToolPageShell>
    );
}
