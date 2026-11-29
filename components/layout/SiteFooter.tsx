import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AUTHOR_INFO, NAV_LINKS, SITE_NAME, TOOL_LINKS } from '@/lib/siteConfig';

/**
 * Semantic site footer providing internal navigation links, all dedicated tool pages, privacy summary, and authorship.
 */
export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-muted/30 text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5 font-bold text-foreground">
              <Image
                src="/logo.png"
                alt="Logotipo de Markdown Tools"
                width={28}
                height={28}
                className="rounded-lg"
              />
              <span>{SITE_NAME}</span>
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Suite Markdown online gratuita con vista previa en tiempo real, Mermaid, KaTeX,
              conversores Word/HTML/PDF, tablas, Diff, divisor y presentaciones. 100% local en tu navegador.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Herramientas
            </h3>
            <ul className="space-y-1.5 text-sm">
              {TOOL_LINKS.slice(0, 6).map((tool) => (
                <li key={tool.href}>
                  <Link
                    href={tool.href}
                    className="text-muted-foreground transition-colors hover:text-foreground underline-offset-4 hover:underline"
                  >
                    {tool.shortTitle}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/herramientas"
                  className="font-semibold text-accent-text transition-colors hover:underline underline-offset-4"
                >
                  Ver todas las herramientas →
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Navegación y Legal
            </h3>
            <ul className="space-y-1.5 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground transition-colors hover:text-foreground underline-offset-4 hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/aviso-legal"
                  className="text-muted-foreground transition-colors hover:text-foreground underline-offset-4 hover:underline"
                >
                  Aviso Legal
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Autoría y Comunidad
            </h3>
            <p className="text-sm text-muted-foreground">
              Desarrollado por <strong className="text-foreground">{AUTHOR_INFO.name}</strong>.
            </p>
            <div className="flex flex-wrap gap-3 text-sm">
              <a
                href={AUTHOR_INFO.github}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-border bg-card px-3 py-1.5 font-medium text-foreground transition-colors hover:bg-muted"
              >
                GitHub
              </a>
              <a
                href={AUTHOR_INFO.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-border bg-card px-3 py-1.5 font-medium text-foreground transition-colors hover:bg-muted"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>© {year} {SITE_NAME}. Licencia MIT. Procesamiento 100% privado en tu navegador.</p>
          <p>Soporte nativo para GitHub Flavored Markdown, Callouts, KaTeX y Mermaid.js.</p>
        </div>
      </div>
    </footer>
  );
}
