'use client';

import React, { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Check,
    Copy,
    Download,
    ExternalLink,
    FileText,
    Loader2,
    Upload,
} from 'lucide-react';
import { queueEditorImport } from '@/lib/shareLink';
import { triggerBlobDownload } from '@/lib/workspaceZip';
import { formatMarkdownDocument } from '@/lib/markdownFormatter';
import { cn } from '@/lib/utils';

export default function WordToMarkdownTool() {
    const router = useRouter();
    const inputRef = useRef<HTMLInputElement>(null);
    const [fileName, setFileName] = useState('');
    const [markdown, setMarkdown] = useState('');
    const [warnings, setWarnings] = useState<string[]>([]);
    const [error, setError] = useState('');
    const [isConverting, setIsConverting] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [copied, setCopied] = useState(false);

    const convertDocxFile = async (file: File) => {
        if (!file.name.toLowerCase().endsWith('.docx')) {
            setError('Por favor selecciona un archivo Word válido con extensión .docx');
            return;
        }
        setError('');
        setWarnings([]);
        setIsConverting(true);
        try {
            const arrayBuffer = await file.arrayBuffer();
            const [mammoth, TurndownServiceModule, gfmPlugin] = await Promise.all([
                import('mammoth'),
                import('turndown'),
                import('turndown-plugin-gfm'),
            ]);
            const result = await mammoth.convertToHtml({ arrayBuffer });
            const TurndownService = TurndownServiceModule.default;
            const turndown = new TurndownService({
                headingStyle: 'atx',
                codeBlockStyle: 'fenced',
                bulletListMarker: '-',
            });
            turndown.use(gfmPlugin.gfm);
            const rawMd = turndown.turndown(result.value);
            const cleanMd = formatMarkdownDocument(rawMd);

            setFileName(file.name.replace(/\.docx$/i, '.md'));
            setMarkdown(cleanMd);
            setWarnings(result.messages.map((m) => m.message).slice(0, 5));
        } catch (err) {
            setError(
                err instanceof Error
                    ? `No se pudo convertir el archivo: ${err.message}`
                    : 'No se pudo leer el archivo .docx.'
            );
        } finally {
            setIsConverting(false);
        }
    };

    const handleCopy = async () => {
        if (!markdown) return;
        await navigator.clipboard.writeText(markdown);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
    };

    const handleDownload = () => {
        if (!markdown) return;
        const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
        triggerBlobDownload(blob, fileName || 'documento-convertido.md');
    };

    const handleOpenInEditor = () => {
        if (!markdown) return;
        queueEditorImport([{ name: fileName || 'Word_Convertido.md', content: markdown }]);
        router.push('/');
    };

    return (
        <div className="space-y-6">
            <input
                ref={inputRef}
                type="file"
                accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void convertDocxFile(f);
                    e.target.value = '';
                }}
            />

            <div
                role="button"
                tabIndex={0}
                onClick={() => inputRef.current?.click()}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        inputRef.current?.click();
                    }
                }}
                onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                }}
                onDragLeave={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                }}
                onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const f = e.dataTransfer.files?.[0];
                    if (f) void convertDocxFile(f);
                }}
                className={cn(
                    'flex min-h-[200px] flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all cursor-pointer',
                    isDragging
                        ? 'border-accent bg-accent/10 scale-[1.01]'
                        : 'border-border bg-card hover:border-accent/60 hover:bg-muted/30'
                )}
            >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/15 text-accent-text mb-3">
                    {isConverting ? (
                        <Loader2 size={28} className="animate-spin" aria-hidden="true" />
                    ) : (
                        <Upload size={28} aria-hidden="true" />
                    )}
                </div>
                <p className="text-base font-bold text-foreground sm:text-lg">
                    {isConverting
                        ? 'Convirtiendo documento Word a Markdown...'
                        : 'Arrastra tu archivo Word (.docx) aquí o haz clic para seleccionarlo'}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                    Mantiene títulos, listas, tablas, negritas, cursivas y enlaces. 100% en tu navegador.
                </p>
            </div>

            {error && (
                <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
                    {error}
                </div>
            )}

            {warnings.length > 0 && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
                    <strong className="font-semibold">Notas de conversión:</strong>{' '}
                    {warnings.join(' · ')}
                </div>
            )}

            {markdown && (
                <div className="rounded-2xl border border-border bg-card overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-3">
                        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                            <FileText size={16} className="text-accent-text" aria-hidden="true" />
                            <span>{fileName}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={handleCopy}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
                            >
                                {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                                <span>{copied ? 'Copiado' : 'Copiar MD'}</span>
                            </button>
                            <button
                                type="button"
                                onClick={handleDownload}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
                            >
                                <Download size={14} aria-hidden="true" />
                                <span>Descargar .md</span>
                            </button>
                            <button
                                type="button"
                                onClick={handleOpenInEditor}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-1.5 text-xs font-bold text-accent-foreground hover:opacity-90 cursor-pointer"
                            >
                                <ExternalLink size={14} aria-hidden="true" />
                                <span>Abrir en el Editor</span>
                            </button>
                        </div>
                    </div>
                    <textarea
                        value={markdown}
                        onChange={(e) => setMarkdown(e.target.value)}
                        rows={16}
                        aria-label="Resultado Markdown convertido"
                        className="w-full resize-y bg-background p-4 font-mono text-xs leading-relaxed text-foreground focus:outline-none"
                    />
                </div>
            )}
        </div>
    );
}
