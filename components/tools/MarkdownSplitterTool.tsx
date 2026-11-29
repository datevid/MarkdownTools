'use client';

import React, { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Download, ExternalLink, FileText, FolderArchive, Scissors, Upload } from 'lucide-react';
import { createZipBlob, triggerBlobDownload } from '@/lib/workspaceZip';
import { queueEditorImport } from '@/lib/shareLink';
import { formatBytes, getUtf8ByteLength, slugifyHeading } from '@/lib/utils';

type SplitMode = 'h1' | 'h2' | 'h3' | 'hr';

interface SplitPart {
    name: string;
    content: string;
    bytes: number;
}

const SAMPLE_BOOK = `# Introducción al Proyecto

Este documento extenso se dividirá automáticamente en capítulos independientes listos para descargar en ZIP o editar en Markdown Tools.

## 1. Arquitectura Base

Explicación de los módulos principales del sistema y su flujo local.

## 2. Guía de Instalación

Pasos detallados para ejecutar el proyecto en desarrollo y producción.

## 3. Despliegue y Rendimiento

Recomendaciones de caché, compresión y optimización de assets estáticos.
`;

function splitMarkdown(raw: string, mode: SplitMode): SplitPart[] {
    const trimmed = raw.trim();
    if (!trimmed) return [];

    const lines = raw.replace(/\r\n?/g, '\n').split('\n');
    const sections: Array<{ title: string; lines: string[] }> = [];
    let currentTitle = '00-introduccion';
    let currentLines: string[] = [];
    let inFence = false;

    const matcher = (line: string): string | null => {
        if (mode === 'h1') {
            const m = line.match(/^#\s+(.+)$/);
            return m ? m[1].trim() : null;
        }
        if (mode === 'h2') {
            const m = line.match(/^##\s+(.+)$/);
            return m ? m[1].trim() : null;
        }
        if (mode === 'h3') {
            const m = line.match(/^###\s+(.+)$/);
            return m ? m[1].trim() : null;
        }
        if (mode === 'hr' && /^\s*---+\s*$/.test(line)) {
            return `seccion-${sections.length + 2}`;
        }
        return null;
    };

    for (const line of lines) {
        if (/^\s{0,3}(`{3,}|~{3,})/.test(line)) {
            inFence = !inFence;
        }

        if (!inFence) {
            const matchedTitle = matcher(line);
            if (matchedTitle !== null) {
                if (currentLines.join('\n').trim().length > 0) {
                    sections.push({ title: currentTitle, lines: currentLines });
                }
                currentTitle = matchedTitle;
                currentLines = mode === 'hr' ? [] : [line];
                continue;
            }
        }
        currentLines.push(line);
    }

    if (currentLines.join('\n').trim().length > 0) {
        sections.push({ title: currentTitle, lines: currentLines });
    }

    return sections.map((sec, idx) => {
        const content = `${sec.lines.join('\n').trim()}\n`;
        const prefix = String(idx + 1).padStart(2, '0');
        const slug = slugifyHeading(sec.title).slice(0, 48);
        return {
            name: `${prefix}-${slug}.md`,
            content,
            bytes: getUtf8ByteLength(content),
        };
    });
}

export default function MarkdownSplitterTool() {
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [source, setSource] = useState(SAMPLE_BOOK);
    const [mode, setMode] = useState<SplitMode>('h2');
    const [isZipping, setIsZipping] = useState(false);

    const parts = useMemo(() => splitMarkdown(source, mode), [source, mode]);

    const handleUpload = async (file: File) => {
        const text = await file.text();
        setSource(text);
    };

    const handleDownloadZip = async () => {
        if (parts.length === 0 || isZipping) return;
        setIsZipping(true);
        try {
            const blob = await createZipBlob(
                parts.map((p) => ({ name: p.name, content: p.content }))
            );
            triggerBlobDownload(blob, 'capitulos-markdown.zip');
        } finally {
            setIsZipping(false);
        }
    };

    const handleLoadIntoEditor = () => {
        if (parts.length === 0) return;
        queueEditorImport(parts.map((p) => ({ name: p.name, content: p.content })));
        router.push('/');
    };

    return (
        <div className="space-y-5">
            <input
                ref={fileInputRef}
                type="file"
                accept=".md,.markdown,.txt"
                className="hidden"
                onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleUpload(f);
                    e.target.value = '';
                }}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        <Scissors size={14} aria-hidden="true" />
                        Dividir por:
                    </span>
                    {(
                        [
                            { id: 'h1', label: '# H1' },
                            { id: 'h2', label: '## H2' },
                            { id: 'h3', label: '### H3' },
                            { id: 'hr', label: '--- (Separador)' },
                        ] as const
                    ).map((opt) => (
                        <button
                            key={opt.id}
                            type="button"
                            onClick={() => setMode(opt.id)}
                            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                mode === opt.id
                                    ? 'border-accent bg-accent/15 text-accent-text'
                                    : 'border-border bg-background text-foreground hover:bg-muted'
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
                    >
                        <Upload size={14} aria-hidden="true" />
                        <span>Subir .md</span>
                    </button>
                    <button
                        type="button"
                        disabled={parts.length === 0 || isZipping}
                        onClick={handleDownloadZip}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-40 cursor-pointer"
                    >
                        <FolderArchive size={14} aria-hidden="true" />
                        <span>Descargar ZIP ({parts.length})</span>
                    </button>
                    <button
                        type="button"
                        disabled={parts.length === 0}
                        onClick={handleLoadIntoEditor}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-1.5 text-xs font-bold text-accent-foreground hover:opacity-90 disabled:opacity-40 cursor-pointer"
                    >
                        <ExternalLink size={14} aria-hidden="true" />
                        <span>Cargar todos al Editor</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="flex flex-col rounded-2xl border border-border bg-card overflow-hidden">
                    <div className="border-b border-border bg-muted/40 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Markdown fuente ({formatBytes(getUtf8ByteLength(source))})
                    </div>
                    <textarea
                        value={source}
                        onChange={(e) => setSource(e.target.value)}
                        rows={16}
                        aria-label="Contenido Markdown para dividir"
                        className="w-full flex-1 resize-y bg-background p-4 font-mono text-xs leading-relaxed text-foreground focus:outline-none"
                    />
                </div>

                <div className="flex flex-col rounded-2xl border border-border bg-card overflow-hidden">
                    <div className="border-b border-border bg-muted/40 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Capítulos resultantes ({parts.length})
                    </div>
                    <div className="flex-1 divide-y divide-border overflow-y-auto max-h-[420px]">
                        {parts.length === 0 ? (
                            <p className="p-6 text-center text-xs text-muted-foreground">
                                Pega o sube un archivo Markdown para generar capítulos.
                            </p>
                        ) : (
                            parts.map((part) => (
                                <div key={part.name} className="flex items-center justify-between gap-3 p-3.5">
                                    <div className="flex min-w-0 items-center gap-2.5">
                                        <FileText size={16} className="shrink-0 text-accent-text" aria-hidden="true" />
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-foreground">
                                                {part.name}
                                            </p>
                                            <p className="text-[11px] font-mono text-muted-foreground">
                                                {formatBytes(part.bytes)}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const blob = new Blob([part.content], {
                                                type: 'text/markdown;charset=utf-8',
                                            });
                                            triggerBlobDownload(blob, part.name);
                                        }}
                                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted cursor-pointer"
                                    >
                                        <Download size={13} aria-hidden="true" />
                                        <span>.md</span>
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
