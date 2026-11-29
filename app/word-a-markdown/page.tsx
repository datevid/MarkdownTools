import type { Metadata } from 'next';
import { ToolPageShell } from '@/components/tools/ToolPageShell';
import WordToMarkdownTool from '@/components/tools/WordToMarkdownTool';
import { SITE_NAME, absoluteUrl } from '@/lib/siteConfig';

export const metadata: Metadata = {
    title: 'Convertir Word (.docx) a Markdown Online Gratis',
    description:
        'Transforma documentos de Microsoft Word (.docx) a Markdown limpio (GFM) conservando encabezados, tablas, listas y enlaces. 100% privado y local en tu navegador.',
    alternates: { canonical: '/word-a-markdown' },
    openGraph: {
        title: `Convertir Word a Markdown Online | ${SITE_NAME}`,
        description:
            'Convierte archivos .docx a Markdown limpio sin subir tus documentos a la nube.',
        url: absoluteUrl('/word-a-markdown'),
        type: 'website',
    },
};

export default function WordToMarkdownPage() {
    return (
        <ToolPageShell
            slug="/word-a-markdown"
            breadcrumbLabel="Word a Markdown"
            title="Convertir Word (.docx) a Markdown Online"
            subtitle="Sube o arrastra un documento de Microsoft Word (.docx) y conviértelo en Markdown limpio listo para GitHub, documentación técnica o flujos con IA."
            appName="Conversor Word a Markdown"
            appDescription="Convierte documentos Word (.docx) a GitHub Flavored Markdown limpio 100% en el navegador."
            highlights={[
                {
                    title: 'Estructura semántica intacta',
                    description:
                        'Conserva títulos (H1–H6), listas numeradas y con viñetas, negritas, cursivas, enlaces y tablas GFM.',
                },
                {
                    title: 'Listo para GitHub y LLMs',
                    description:
                        'Elimina estilos propietarios de Word y formatea el Markdown resultante para usarlo en repositorios o prompts de IA.',
                },
                {
                    title: 'Privacidad garantizada',
                    description:
                        'El archivo .docx se lee y convierte en la memoria de tu navegador; nunca se sube a servidores externos.',
                },
            ]}
            faqs={[
                {
                    q: '¿Qué formatos de Word son compatibles?',
                    a: 'Es compatible con archivos modernos de Microsoft Word (.docx), así como documentos exportados como .docx desde Google Docs o LibreOffice Writer.',
                },
                {
                    q: '¿Puedo seguir editando el resultado con diagramas Mermaid o KaTeX?',
                    a: 'Sí. Haz clic en "Abrir en el Editor" para cargar el archivo Markdown directamente en el espacio de trabajo principal.',
                },
                {
                    q: '¿Existe algún límite de tamaño o número de conversiones?',
                    a: 'No hay límites de uso ni cuentas requeridas. Todo corre en tu propio equipo.',
                },
            ]}
        >
            <WordToMarkdownTool />
        </ToolPageShell>
    );
}
