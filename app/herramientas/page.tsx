import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { JsonLd } from '@/components/seo/JsonLd';
import { AUTHOR_INFO, SITE_NAME, TOOL_LINKS, absoluteUrl } from '@/lib/siteConfig';

export const metadata: Metadata = {
    title: 'Herramientas Markdown Online Gratis — Suite Completa Local',
    description:
        'Explora todas las herramientas gratuitas de Markdown Tools: generador de tablas, Word a Markdown, HTML a Markdown, Markdown a Word y PDF, comparador Diff, divisor de archivos, presentaciones y Binding Tool.',
    alternates: { canonical: '/herramientas' },
    openGraph: {
        title: `Herramientas Markdown Online Gratis | ${SITE_NAME}`,
        description:
            'Suite completa de conversores y utilidades Markdown 100% privadas en tu navegador.',
        url: absoluteUrl('/herramientas'),
        type: 'website',
        images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Herramientas Markdown Tools' }],
    },
};

export default function HerramientasHubPage() {
    const categories = Array.from(new Set(TOOL_LINKS.map((t) => t.category)));

    const jsonLd = [
        {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: `Hub de Herramientas — ${SITE_NAME}`,
            url: absoluteUrl('/herramientas'),
            description: metadata.description,
            inLanguage: 'es',
            author: { '@type': 'Person', name: AUTHOR_INFO.name },
            mainEntity: {
                '@type': 'ItemList',
                itemListElement: TOOL_LINKS.map((tool, index) => ({
                    '@type': 'ListItem',
                    position: index + 1,
                    name: tool.title,
                    url: absoluteUrl(tool.href),
                    description: tool.desc,
                })),
            },
        },
        {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Inicio', item: absoluteUrl('/') },
                {
                    '@type': 'ListItem',
                    position: 2,
                    name: 'Herramientas',
                    item: absoluteUrl('/herramientas'),
                },
            ],
        },
    ];

    return (
        <div className="min-h-screen flex flex-col bg-background text-foreground">
            <JsonLd data={jsonLd} />
            <SiteHeader />

            <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12 space-y-12">
                <nav aria-label="Ruta de navegación" className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Link href="/" className="hover:text-foreground transition-colors">
                        Inicio
                    </Link>
                    <ChevronRight size={13} aria-hidden="true" />
                    <span className="font-medium text-foreground">Herramientas</span>
                </nav>

                <section aria-labelledby="hub-heading" className="max-w-3xl space-y-4">
                    <h1
                        id="hub-heading"
                        className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl"
                    >
                        Herramientas Markdown Online Gratis
                    </h1>
                    <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
                        Accede a nuestra suite completa de conversores, generadores y utilidades para
                        documentación técnica. Cada herramienta tiene su propia página optimizada y se
                        ejecuta 100% en tu navegador sin enviar archivos a servidores externos.
                    </p>
                    <div className="pt-1">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-accent-foreground hover:opacity-90 transition-opacity"
                        >
                            <span>Abrir Editor Principal</span>
                            <ArrowRight size={16} aria-hidden="true" />
                        </Link>
                    </div>
                </section>

                <div className="space-y-10">
                    {categories.map((category) => {
                        const items = TOOL_LINKS.filter((t) => t.category === category);
                        return (
                            <section key={category} className="space-y-4">
                                <h2 className="text-xl font-bold tracking-tight text-foreground border-b border-border pb-2">
                                    {category}
                                </h2>
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                    {items.map((tool) => (
                                        <Link
                                            key={tool.href}
                                            href={tool.href}
                                            className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-5 transition-all hover:border-accent/50 hover:shadow-md"
                                        >
                                            <div className="space-y-2">
                                                <h3 className="text-base font-bold text-foreground group-hover:text-accent-text transition-colors">
                                                    {tool.title}
                                                </h3>
                                                <p className="text-sm leading-relaxed text-muted-foreground">
                                                    {tool.desc}
                                                </p>
                                            </div>
                                            <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-accent-text">
                                                <span>Abrir herramienta</span>
                                                <ArrowRight
                                                    size={14}
                                                    aria-hidden="true"
                                                    className="transition-transform group-hover:translate-x-0.5"
                                                />
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        );
                    })}
                </div>
            </main>

            <SiteFooter />
        </div>
    );
}
