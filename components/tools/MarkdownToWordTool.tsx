'use client';

import React, { useRef, useState } from 'react';
import { Download, FileType2, Loader2, Upload } from 'lucide-react';
import { triggerBlobDownload } from '@/lib/workspaceZip';
import type { DocxExportOptions } from '@/lib/docxExport';

const SAMPLE_MD = `# Informe Técnico de Arquitectura

Este documento fue convertido de **Markdown** a **Word (.docx)** de forma 100% local en el navegador.

## Objetivos principales

- Mantener la jerarquía de encabezados (H1–H6).
- Conservar listas ordenadas, viñetas y tareas.
- Exportar tablas GFM y bloques de código con formato limpio.

## Resumen de componentes

| Módulo | Tecnología | Estado |
| :--- | :--- | :---: |
| Editor | Next.js + unified | Activo |
| Exportador Word | docx (client-side) | Listo |

> Nota: Ningún archivo se envía a servidores externos.
`;

export default function MarkdownToWordTool() {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [markdown, setMarkdown] = useState(SAMPLE_MD);
    const [docTitle, setDocTitle] = useState('Informe_Tecnico');
    const [fontFamily, setFontFamily] = useState<NonNullable<DocxExportOptions['fontFamily']>>('Calibri');
    const [isExporting, setIsExporting] = useState(false);
    const [statusMsg, setStatusMsg] = useState('');

    const handleUploadMd = async (file: File) => {
        const text = await file.text();
        setMarkdown(text);
        setDocTitle(file.name.replace(/\.(md|markdown|txt)$/i, '') || 'Documento');
        setStatusMsg(`Archivo "${file.name}" cargado.`);
    };

    const handleGenerateDocx = async () => {
        if (!markdown.trim() || isExporting) return;
        setIsExporting(true);
        setStatusMsg('');
        try {
            const { markdownToDocxBlob } = await import('@/lib/docxExport');
            const safeName = docTitle.trim().replace(/[<>:"/\\|?*]+/g, '_') || 'documento';
            const blob = await markdownToDocxBlob(markdown, {
                title: safeName,
                fontFamily,
            });
            triggerBlobDownload(blob, `${safeName}.docx`);
            setStatusMsg(`Descargado "${safeName}.docx" correctamente.`);
        } catch (err) {
            setStatusMsg(
                err instanceof Error
                    ? `Error al generar Word: ${err.message}`
                    : 'No se pudo generar el documento .docx'
            );
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <div className="space-y-4">
            <input
                ref={fileInputRef}
                type="file"
                accept=".md,.markdown,.txt"
                className="hidden"
                onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleUploadMd(f);
                    e.target.value = '';
                }}
            />

            <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-border bg-card p-4">
                <div className="flex flex-wrap items-end gap-3">
                    <div>
                        <label
                            htmlFor="docx-title"
                            className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground"
                        >
                            Nombre del archivo (.docx)
                        </label>
                        <input
                            id="docx-title"
                            type="text"
                            value={docTitle}
                            onChange={(e) => setDocTitle(e.target.value)}
                            className="h-9 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="docx-font"
                            className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground"
                        >
                            Tipografía Word
                        </label>
                        <select
                            id="docx-font"
                            value={fontFamily}
                            onChange={(e) =>
                                setFontFamily(e.target.value as NonNullable<DocxExportOptions['fontFamily']>)
                            }
                            className="h-9 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-ring"
                        >
                            <option value="Calibri">Calibri (Corporativo)</option>
                            <option value="Arial">Arial (Técnico)</option>
                            <option value="Georgia">Georgia (Editorial)</option>
                        </select>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
                    >
                        <Upload size={14} aria-hidden="true" />
                        <span>Cargar .md</span>
                    </button>
                    <button
                        type="button"
                        disabled={!markdown.trim() || isExporting}
                        onClick={handleGenerateDocx}
                        className="inline-flex h-9 items-center gap-2 rounded-xl bg-accent px-4 text-xs font-bold text-accent-foreground hover:opacity-90 disabled:opacity-40 cursor-pointer"
                    >
                        {isExporting ? (
                            <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                        ) : (
                            <Download size={15} aria-hidden="true" />
                        )}
                        <span>{isExporting ? 'Generando .docx...' : 'Descargar Word (.docx)'}</span>
                    </button>
                </div>
            </div>

            {statusMsg && (
                <div className="flex items-center gap-2 rounded-xl border border-accent/30 bg-accent/10 px-4 py-2.5 text-xs font-medium text-foreground">
                    <FileType2 size={15} className="text-accent-text" aria-hidden="true" />
                    <span>{statusMsg}</span>
                </div>
            )}

            <div className="rounded-2xl border border-border bg-card overflow-hidden">
                <div className="border-b border-border bg-muted/40 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Documento Markdown de entrada
                </div>
                <textarea
                    value={markdown}
                    onChange={(e) => setMarkdown(e.target.value)}
                    rows={16}
                    aria-label="Contenido Markdown para convertir a Word"
                    className="w-full resize-y bg-background p-4 font-mono text-xs leading-relaxed text-foreground focus:outline-none"
                />
            </div>
        </div>
    );
}
