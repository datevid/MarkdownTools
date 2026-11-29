import React from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown, ChevronRight, ShieldCheck } from 'lucide-react';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { JsonLd } from '@/components/seo/JsonLd';
import { AUTHOR_INFO, SITE_NAME, TOOL_LINKS, absoluteUrl } from '@/lib/siteConfig';

export interface ToolFaqItem {
    q: string;
    a: string;
}

export interface ToolHighlight {
    title: string;
    description: string;
}

export interface ToolPageShellProps {
    slug: string;
    breadcrumbLabel: string;
    title: string;
    subtitle: string;
    appName: string;
    appDescription: string;
    highlights: ReadonlyArray<ToolHighlight>;
    faqs: ReadonlyArray<ToolFaqItem>;
    children: React.ReactNode;
}

/**
 * Shared SEO-optimized page layout for every dedicated interactive tool route.
 * Leads with a clean, badge-free H1, mounts the interactive tool above the fold,
 * and renders WebApplication + FAQPage + BreadcrumbList JSON-LD plus related tools.
 */
export function ToolPageShell({
    slug,
    breadcrumbLabel,
    title,
    subtitle,
    appName,
    appDescription,
    highlights,
    faqs,
    children,
}: ToolPageShellProps) {
    const canonicalUrl = absoluteUrl(slug);
    const relatedTools = TOOL_LINKS.filter((t) => t.href !== slug).slice(0, 6);

    const jsonLd = [
        {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: `${appName} — ${SITE_NAME}`,
            url: canonicalUrl,
            applicationCategory: 'DeveloperApplication',
            operatingSystem: 'Web',
            isAccessibleForFree: true,
            inLanguage: 'es',
            description: appDescription,
            offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'USD',
            },
            author: {
                '@type': 'Person',
                name: AUTHOR_INFO.name,
            },
        },
        {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqs.map((item) => ({
                '@type': 'Question',
                name: item.q,
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: item.a,
                },
            })),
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
                { '@type': 'ListItem', position: 3, name: breadcrumbLabel, item: canonicalUrl },
            ],
        },
    ];

    return (
        <div className="min-h-screen flex flex-col bg-background text-foreground">
            <JsonLd data={jsonLd} />
            <SiteHeader />

            <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 space-y-12">
                {/* Breadcrumb */}
                <nav aria-label="Ruta de navegación" className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                    <Link href="/" className="hover:text-foreground transition-colors">
                        Inicio
                    </Link>
                    <ChevronRight size={13} aria-hidden="true" />
                    <Link href="/herramientas" className="hover:text-foreground transition-colors">
                        Herramientas
                    </Link>
                    <ChevronRight size={13} aria-hidden="true" />
                    <span className="font-medium text-foreground">{breadcrumbLabel}</span>
                </nav>

                {/* Clean Hero leading directly with H1 */}
                <section aria-labelledby="tool-hero-heading" className="max-w-3xl space-y-3">
                    <h1
                        id="tool-hero-heading"
                        className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
                    >
                        {title}
                    </h1>
                    <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
                        {subtitle}
                    </p>
                </section>

                {/* Interactive Tool Workspace */}
                <section aria-label={appName}>{children}</section>

                {/* Key Benefits / Privacy */}
                <section className="space-y-5 border-t border-border pt-10">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                            ¿Por qué usar {appName} en Markdown Tools?
                        </h2>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                            <ShieldCheck size={15} aria-hidden="true" />
                            100% procesamiento local en tu navegador
                        </span>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        {highlights.map((item) => (
                            <div
                                key={item.title}
                                className="rounded-2xl border border-border bg-card p-5 space-y-2"
                            >
                                <h3 className="text-base font-bold text-foreground">{item.title}</h3>
                                <p className="text-sm leading-relaxed text-muted-foreground">
                                    {item.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* FAQ Section */}
                <section className="space-y-4 border-t border-border pt-10">
                    <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                        Preguntas frecuentes
                    </h2>
                    <div className="divide-y divide-border rounded-2xl border border-border bg-card">
                        {faqs.map((faq) => (
                            <details key={faq.q} className="group p-5">
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-foreground sm:text-base">
                                    <span>{faq.q}</span>
                                    <ChevronDown
                                        size={18}
                                        aria-hidden="true"
                                        className="shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                                    />
                                </summary>
                                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                                    {faq.a}
                                </p>
                            </details>
                        ))}
                    </div>
                </section>

                {/* Related Tools */}
                <section className="space-y-4 border-t border-border pt-10">
                    <div className="flex items-center justify-between gap-3">
                        <h2 className="text-xl font-bold tracking-tight text-foreground">
                            Más herramientas Markdown
                        </h2>
                        <Link
                            href="/herramientas"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-text hover:underline"
                        >
                            <span>Ver todas</span>
                            <ArrowRight size={15} aria-hidden="true" />
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {relatedTools.map((tool) => (
                            <Link
                                key={tool.href}
                                href={tool.href}
                                className="group rounded-2xl border border-border bg-card p-4 transition-colors hover:border-accent/50 hover:bg-muted/30"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <h3 className="text-sm font-bold text-foreground group-hover:text-accent-text transition-colors">
                                        {tool.title}
                                    </h3>
                                    <ArrowRight
                                        size={15}
                                        aria-hidden="true"
                                        className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-accent-text"
                                    />
                                </div>
                                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                                    {tool.desc}
                                </p>
                            </Link>
                        ))}
                    </div>
                </section>
            </main>

            <SiteFooter />
        </div>
    );
}
