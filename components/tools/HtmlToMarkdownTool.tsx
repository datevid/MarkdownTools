'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Copy, Download, ExternalLink, Trash2 } from 'lucide-react';
import { queueEditorImport } from '@/lib/shareLink';
import { triggerBlobDownload } from '@/lib/workspaceZip';
import { formatMarkdownDocument } from '@/lib/markdownFormatter';

const SAMPLE_HTML = `<h1>Guía de Migración a Markdown</h1>
<p>Pega aquí contenido copiado desde <strong>Notion</strong>, <em>Google Docs</em>, Word o cualquier página web.</p>
<ul>
  <li>Conserva <strong>negritas</strong>, <em>cursivas</em> y <code>código inline</code>.</li>
  <li>Convierte tablas HTML automáticamente a GitHub Flavored Markdown.</li>
</ul>
<table>
  <thead><tr><th>Formato origen</th><th>Resultado</th></tr></thead>
  <tbody>
    <tr><td>HTML / Web</td><td>Markdown GFM limpio</td></tr>
    <tr><td>Google Docs / Notion</td><td>Encabezados y listas</td></tr>
  </tbody>
</table>`;

export default function HtmlToMarkdownTool() {
    const router = useRouter();
    const [htmlInput, setHtmlInput] = useState(SAMPLE_HTML);
    const [markdownOutput, setMarkdownOutput] = useState('');
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        let cancelled = false;
        const run = async () => {
            if (!htmlInput.trim()) {
                setMarkdownOutput('');
                return;
            }
            const [TurndownServiceModule, gfmPlugin] = await Promise.all([
                import('turndown'),
                import('turndown-plugin-gfm'),
            ]);
            if (cancelled) return;
            const TurndownService = TurndownServiceModule.default;
            const turndown = new TurndownService({
                headingStyle: 'atx',
                codeBlockStyle: 'fenced',
                bulletListMarker: '-',
            });
            turndown.use(gfmPlugin.gfm);
            const raw = turndown.turndown(htmlInput);
            setMarkdownOutput(formatMarkdownDocument(raw));
        };
        void run();
        return () => {
            cancelled = true;
        };
    }, [htmlInput]);

    const handleRichPaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
        const html = e.clipboardData.getData('text/html');
        if (html && html.trim()) {
            e.preventDefault();
            setHtmlInput(html);
        }
    };

    const handleCopy = async () => {
        if (!markdownOutput) return;
        await navigator.clipboard.writeText(markdownOutput);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
    };

    const handleDownload = () => {
        if (!markdownOutput) return;
        const blob = new Blob([markdownOutput], { type: 'text/markdown;charset=utf-8' });
        triggerBlobDownload(blob, 'html-convertido.md');
    };

    const handleOpenInEditor = () => {
        if (!markdownOutput) return;
        queueEditorImport([{ name: 'HTML_Convertido.md', content: markdownOutput }]);
        router.push('/');
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card p-3">
                <p className="text-xs text-muted-foreground">
                    Truco: presiona <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">Ctrl+V</kbd> dentro del panel izquierdo tras copiar texto enriquecido desde Google Docs, Notion o una web.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setHtmlInput('')}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
                    >
                        <Trash2 size={14} aria-hidden="true" />
                        <span>Limpiar</span>
                    </button>
                    <button
                        type="button"
                        onClick={handleCopy}
                        disabled={!markdownOutput}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-40 cursor-pointer"
                    >
                        {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                        <span>{copied ? 'Copiado' : 'Copiar MD'}</span>
                    </button>
                    <button
                        type="button"
                        onClick={handleDownload}
                        disabled={!markdownOutput}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-40 cursor-pointer"
                    >
                        <Download size={14} aria-hidden="true" />
                        <span>Descargar .md</span>
                    </button>
                    <button
                        type="button"
                        onClick={handleOpenInEditor}
                        disabled={!markdownOutput}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-1.5 text-xs font-bold text-accent-foreground hover:opacity-90 disabled:opacity-40 cursor-pointer"
                    >
                        <ExternalLink size={14} aria-hidden="true" />
                        <span>Abrir en el Editor</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="flex flex-col rounded-2xl border border-border bg-card overflow-hidden">
                    <div className="border-b border-border bg-muted/40 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Entrada HTML o Texto Enriquecido (Ctrl+V)
                    </div>
                    <textarea
                        value={htmlInput}
                        onChange={(e) => setHtmlInput(e.target.value)}
                        onPaste={handleRichPaste}
                        rows={16}
                        aria-label="Código HTML o texto enriquecido"
                        placeholder="Pega aquí tu HTML o texto copiado desde Notion / Google Docs / Word..."
                        className="w-full flex-1 resize-y bg-background p-4 font-mono text-xs leading-relaxed text-foreground focus:outline-none"
                    />
                </div>

                <div className="flex flex-col rounded-2xl border border-border bg-card overflow-hidden">
                    <div className="border-b border-border bg-muted/40 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Salida Markdown Limpio (GFM)
                    </div>
                    <textarea
                        value={markdownOutput}
                        readOnly
                        rows={16}
                        aria-label="Salida Markdown"
                        className="w-full flex-1 resize-y bg-background p-4 font-mono text-xs leading-relaxed text-foreground focus:outline-none"
                    />
                </div>
            </div>
        </div>
    );
}
