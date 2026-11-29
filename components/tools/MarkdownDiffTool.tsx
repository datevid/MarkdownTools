'use client';

import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, Check, Copy, Upload } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DiffChunk {
    value: string;
    added?: boolean;
    removed?: boolean;
}

const SAMPLE_LEFT = `# Plan de Lanzamiento v1.0

## Características
- Editor Markdown con vista dividida
- Exportación a PDF y HTML
- Soporte de diagramas Mermaid

## Fecha estimada
Q2 2026`;

const SAMPLE_RIGHT = `# Plan de Lanzamiento v2.0

## Características
- Editor Markdown con vista dividida e híbrida
- Exportación a PDF, Word (.docx) y HTML
- Soporte de diagramas Mermaid (SVG y PNG)
- Comparador Diff y Divisor de archivos

## Fecha estimada
Q4 2026`;

export default function MarkdownDiffTool() {
    const [leftText, setLeftText] = useState(SAMPLE_LEFT);
    const [rightText, setRightText] = useState(SAMPLE_RIGHT);
    const [mode, setMode] = useState<'lines' | 'words'>('lines');
    const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
    const [chunks, setChunks] = useState<DiffChunk[]>([]);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        let cancelled = false;
        const compute = async () => {
            const diffLib = await import('diff');
            if (cancelled) return;
            const res =
                mode === 'lines'
                    ? diffLib.diffLines(leftText, rightText, { ignoreWhitespace })
                    : diffLib.diffWords(leftText, rightText);
            setChunks(res);
        };
        void compute();
        return () => {
            cancelled = true;
        };
    }, [leftText, rightText, mode, ignoreWhitespace]);

    const addedCount = chunks
        .filter((c) => c.added)
        .reduce((acc, c) => acc + c.value.split('\n').filter(Boolean).length, 0);
    const removedCount = chunks
        .filter((c) => c.removed)
        .reduce((acc, c) => acc + c.value.split('\n').filter(Boolean).length, 0);

    const handleUpload = (side: 'left' | 'right', file: File) => {
        void file.text().then((text) => {
            if (side === 'left') setLeftText(text);
            else setRightText(text);
        });
    };

    const handleCopyUnified = async () => {
        const patch = chunks
            .map((c) => {
                const prefix = c.added ? '+ ' : c.removed ? '- ' : '  ';
                return c.value
                    .split('\n')
                    .map((line, idx, arr) =>
                        idx === arr.length - 1 && line === '' ? '' : `${prefix}${line}`
                    )
                    .filter(Boolean)
                    .join('\n');
            })
            .filter(Boolean)
            .join('\n');
        await navigator.clipboard.writeText(patch);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
    };

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3">
                <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-xl border border-border bg-background p-0.5">
                        <button
                            type="button"
                            onClick={() => setMode('lines')}
                            className={cn(
                                'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                                mode === 'lines'
                                    ? 'bg-accent text-accent-foreground'
                                    : 'text-muted-foreground hover:text-foreground'
                            )}
                        >
                            Por líneas
                        </button>
                        <button
                            type="button"
                            onClick={() => setMode('words')}
                            className={cn(
                                'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                                mode === 'words'
                                    ? 'bg-accent text-accent-foreground'
                                    : 'text-muted-foreground hover:text-foreground'
                            )}
                        >
                            Por palabras
                        </button>
                    </div>

                    {mode === 'lines' && (
                        <label className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground cursor-pointer">
                            <input
                                type="checkbox"
                                checked={ignoreWhitespace}
                                onChange={(e) => setIgnoreWhitespace(e.target.checked)}
                                className="h-3.5 w-3.5 rounded border-border"
                            />
                            <span>Ignorar espacios</span>
                        </label>
                    )}

                    <button
                        type="button"
                        onClick={() => {
                            const prev = leftText;
                            setLeftText(rightText);
                            setRightText(prev);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
                    >
                        <ArrowLeftRight size={14} aria-hidden="true" />
                        <span>Intercambiar</span>
                    </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                        +{addedCount} añadidos
                    </span>
                    <span className="rounded-lg bg-rose-500/15 px-2.5 py-1 text-xs font-bold text-rose-700 dark:text-rose-300 tabular-nums">
                        -{removedCount} eliminados
                    </span>
                    <button
                        type="button"
                        onClick={handleCopyUnified}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
                    >
                        {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                        <span>{copied ? 'Copiado' : 'Copiar Diff'}</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="flex flex-col rounded-2xl border border-border bg-card overflow-hidden">
                    <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                            Versión Original (A)
                        </span>
                        <label className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-[11px] font-semibold text-foreground hover:bg-muted cursor-pointer">
                            <Upload size={12} aria-hidden="true" />
                            <span>Cargar .md</span>
                            <input
                                type="file"
                                accept=".md,.markdown,.txt"
                                className="hidden"
                                onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) handleUpload('left', f);
                                    e.target.value = '';
                                }}
                            />
                        </label>
                    </div>
                    <textarea
                        value={leftText}
                        onChange={(e) => setLeftText(e.target.value)}
                        rows={11}
                        aria-label="Documento Markdown original"
                        className="w-full resize-y bg-background p-4 font-mono text-xs leading-relaxed text-foreground focus:outline-none"
                    />
                </div>

                <div className="flex flex-col rounded-2xl border border-border bg-card overflow-hidden">
                    <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                            Versión Modificada (B)
                        </span>
                        <label className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-[11px] font-semibold text-foreground hover:bg-muted cursor-pointer">
                            <Upload size={12} aria-hidden="true" />
                            <span>Cargar .md</span>
                            <input
                                type="file"
                                accept=".md,.markdown,.txt"
                                className="hidden"
                                onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) handleUpload('right', f);
                                    e.target.value = '';
                                }}
                            />
                        </label>
                    </div>
                    <textarea
                        value={rightText}
                        onChange={(e) => setRightText(e.target.value)}
                        rows={11}
                        aria-label="Documento Markdown modificado"
                        className="w-full resize-y bg-background p-4 font-mono text-xs leading-relaxed text-foreground focus:outline-none"
                    />
                </div>
            </div>

            {/* Diff Output */}
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
                <div className="border-b border-border bg-muted/40 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Resultado de la comparación
                </div>
                <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words">
                    {chunks.map((part, idx) => (
                        <span
                            key={idx}
                            className={cn(
                                part.added &&
                                    'bg-emerald-500/20 text-emerald-900 dark:text-emerald-200 rounded-xs px-0.5',
                                part.removed &&
                                    'bg-rose-500/20 text-rose-900 dark:text-rose-200 line-through rounded-xs px-0.5'
                            )}
                        >
                            {part.value}
                        </span>
                    ))}
                </pre>
            </div>
        </div>
    );
}
