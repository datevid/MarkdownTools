'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    AlignCenter,
    AlignLeft,
    AlignRight,
    Check,
    ClipboardPaste,
    Copy,
    Download,
    ExternalLink,
    Plus,
    Trash2,
} from 'lucide-react';
import { queueEditorImport } from '@/lib/shareLink';
import { triggerBlobDownload } from '@/lib/workspaceZip';
import { cn } from '@/lib/utils';

type ColAlign = 'left' | 'center' | 'right';

function escapePipe(val: string): string {
    return val.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

function parseDelimitedText(raw: string): string[][] {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    const lines = trimmed.split(/\r?\n/);
    const firstLine = lines[0] ?? '';
    const delimiter = firstLine.includes('\t')
        ? '\t'
        : firstLine.includes(';') && !firstLine.includes(',')
          ? ';'
          : ',';

    return lines.map((line) => {
        if (delimiter === '\t') {
            return line.split('\t').map((c) => c.trim());
        }
        const cells: string[] = [];
        let current = '';
        let inQuotes = false;
        for (let i = 0; i < line.length; i += 1) {
            const ch = line[i];
            if (ch === '"') {
                if (inQuotes && line[i + 1] === '"') {
                    current += '"';
                    i += 1;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (ch === delimiter && !inQuotes) {
                cells.push(current.trim());
                current = '';
            } else {
                current += ch;
            }
        }
        cells.push(current.trim());
        return cells;
    });
}

export default function TableGeneratorTool() {
    const router = useRouter();
    const [rows, setRows] = useState<string[][]>([
        ['Herramienta', 'Formato', 'Privacidad'],
        ['Markdown Tools', 'GFM + KaTeX + Mermaid', '100% Local'],
        ['Binder', 'Multi-archivo .md', 'Sin servidor'],
        ['Exportador', 'PDF / Word / HTML', 'Instantáneo'],
    ]);
    const [alignments, setAlignments] = useState<ColAlign[]>(['left', 'left', 'center']);
    const [pasteInput, setPasteInput] = useState('');
    const [showPasteBox, setShowPasteBox] = useState(false);
    const [copied, setCopied] = useState(false);

    const colCount = rows[0]?.length ?? 0;

    const updateCell = (r: number, c: number, value: string) => {
        setRows((prev) =>
            prev.map((row, rIdx) =>
                rIdx === r ? row.map((cell, cIdx) => (cIdx === c ? value : cell)) : row
            )
        );
    };

    const addRow = () => {
        setRows((prev) => [...prev, Array.from({ length: colCount }, () => '')]);
    };

    const removeRow = (rIdx: number) => {
        if (rows.length <= 2) return;
        setRows((prev) => prev.filter((_, idx) => idx !== rIdx));
    };

    const addColumn = () => {
        setRows((prev) =>
            prev.map((row, rIdx) => [...row, rIdx === 0 ? `Columna ${row.length + 1}` : ''])
        );
        setAlignments((prev) => [...prev, 'left']);
    };

    const removeColumn = (cIdx: number) => {
        if (colCount <= 1) return;
        setRows((prev) => prev.map((row) => row.filter((_, idx) => idx !== cIdx)));
        setAlignments((prev) => prev.filter((_, idx) => idx !== cIdx));
    };

    const cycleAlignment = (cIdx: number) => {
        const order: ColAlign[] = ['left', 'center', 'right'];
        setAlignments((prev) =>
            prev.map((a, idx) =>
                idx === cIdx ? order[(order.indexOf(a) + 1) % order.length] : a
            )
        );
    };

    const handleImportPaste = () => {
        const parsed = parseDelimitedText(pasteInput);
        if (parsed.length === 0) return;
        const maxCols = Math.max(...parsed.map((r) => r.length));
        const normalized = parsed.map((r) => {
            const copy = [...r];
            while (copy.length < maxCols) copy.push('');
            return copy;
        });
        if (normalized.length === 1) {
            normalized.push(Array.from({ length: maxCols }, () => ''));
        }
        setRows(normalized);
        setAlignments(Array.from({ length: maxCols }, () => 'left'));
        setPasteInput('');
        setShowPasteBox(false);
    };

    const markdownOutput = useMemo(() => {
        if (rows.length === 0 || colCount === 0) return '';
        const escaped = rows.map((row) => row.map(escapePipe));
        const widths = Array.from({ length: colCount }, (_, cIdx) =>
            Math.max(3, ...escaped.map((r) => (r[cIdx] ?? '').length))
        );

        const formatRow = (row: string[]) =>
            `| ${row.map((cell, cIdx) => cell.padEnd(widths[cIdx], ' ')).join(' | ')} |`;

        const sepRow = `| ${widths
            .map((w, cIdx) => {
                const align = alignments[cIdx] ?? 'left';
                if (align === 'center') return `:${'-'.repeat(Math.max(1, w - 2))}:`;
                if (align === 'right') return `${'-'.repeat(Math.max(2, w - 1))}:`;
                return `:${'-'.repeat(Math.max(2, w - 1))}`;
            })
            .join(' | ')} |`;

        return [formatRow(escaped[0]), sepRow, ...escaped.slice(1).map(formatRow)].join('\n');
    }, [rows, alignments, colCount]);

    const handleCopy = async () => {
        await navigator.clipboard.writeText(markdownOutput);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
    };

    const handleDownload = () => {
        const blob = new Blob([`${markdownOutput}\n`], { type: 'text/markdown;charset=utf-8' });
        triggerBlobDownload(blob, 'tabla-markdown.md');
    };

    const handleOpenInEditor = () => {
        queueEditorImport([
            {
                name: 'Tabla_Markdown.md',
                content: `# Tabla Markdown\n\n${markdownOutput}\n`,
            },
        ]);
        router.push('/');
    };

    return (
        <div className="space-y-6">
            {/* Action Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card p-3">
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={addRow}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
                    >
                        <Plus size={14} aria-hidden="true" />
                        <span>Añadir fila</span>
                    </button>
                    <button
                        type="button"
                        onClick={addColumn}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
                    >
                        <Plus size={14} aria-hidden="true" />
                        <span>Añadir columna</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setShowPasteBox((v) => !v)}
                        className={cn(
                            'inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer',
                            showPasteBox
                                ? 'border-accent bg-accent/15 text-accent-text'
                                : 'border-border bg-background text-foreground hover:bg-muted'
                        )}
                    >
                        <ClipboardPaste size={14} aria-hidden="true" />
                        <span>Pegar desde Excel / CSV</span>
                    </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
                    >
                        {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                        <span>{copied ? 'Copiado' : 'Copiar Markdown'}</span>
                    </button>
                    <button
                        type="button"
                        onClick={handleDownload}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
                    >
                        <Download size={14} aria-hidden="true" />
                        <span>Descargar .md</span>
                    </button>
                    <button
                        type="button"
                        onClick={handleOpenInEditor}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-bold text-accent-foreground hover:opacity-90 transition-opacity cursor-pointer"
                    >
                        <ExternalLink size={14} aria-hidden="true" />
                        <span>Abrir en el Editor</span>
                    </button>
                </div>
            </div>

            {/* Optional Excel / CSV Paste Panel */}
            {showPasteBox && (
                <div className="rounded-2xl border border-accent/40 bg-accent/5 p-4 space-y-3">
                    <label
                        htmlFor="excel-csv-paste"
                        className="block text-xs font-bold uppercase tracking-wider text-foreground"
                    >
                        Pega celdas copiadas de Excel, Google Sheets o texto CSV
                    </label>
                    <textarea
                        id="excel-csv-paste"
                        rows={5}
                        value={pasteInput}
                        onChange={(e) => setPasteInput(e.target.value)}
                        placeholder={'Nombre,Rol,Equipo\nAna,Frontend,Core\nLuis,Backend,API'}
                        className="w-full rounded-xl border border-border bg-background p-3 font-mono text-xs text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <div className="flex items-center justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setShowPasteBox(false)}
                            className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted cursor-pointer"
                        >
                            Cancelar
                        </button>
                        <button
                            type="button"
                            onClick={handleImportPaste}
                            className="rounded-lg bg-accent px-3.5 py-1.5 text-xs font-bold text-accent-foreground hover:opacity-90 cursor-pointer"
                        >
                            Convertir a tabla
                        </button>
                    </div>
                </div>
            )}

            {/* Visual Grid Editor */}
            <div className="overflow-x-auto rounded-2xl border border-border bg-card">
                <table className="w-full border-collapse text-sm">
                    <thead>
                        <tr className="border-b border-border bg-muted/40">
                            <th className="w-10 p-2 text-center text-[11px] font-bold text-muted-foreground">
                                #
                            </th>
                            {rows[0]?.map((_, cIdx) => {
                                const align = alignments[cIdx] ?? 'left';
                                return (
                                    <th key={cIdx} className="min-w-[150px] border-l border-border p-2">
                                        <div className="flex items-center justify-between gap-1">
                                            <button
                                                type="button"
                                                onClick={() => cycleAlignment(cIdx)}
                                                title={`Alineación: ${align} (clic para cambiar)`}
                                                className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-[11px] font-medium text-foreground hover:bg-muted cursor-pointer"
                                            >
                                                {align === 'left' && <AlignLeft size={12} />}
                                                {align === 'center' && <AlignCenter size={12} />}
                                                {align === 'right' && <AlignRight size={12} />}
                                                <span className="capitalize">{align}</span>
                                            </button>
                                            <button
                                                type="button"
                                                disabled={colCount <= 1}
                                                onClick={() => removeColumn(cIdx)}
                                                aria-label={`Eliminar columna ${cIdx + 1}`}
                                                className="rounded-md p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-30 cursor-pointer"
                                            >
                                                <Trash2 size={13} />
                                            </button>
                                        </div>
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {rows.map((row, rIdx) => (
                            <tr
                                key={rIdx}
                                className={cn(rIdx === 0 && 'bg-accent/5')}
                            >
                                <td className="p-2 text-center text-xs text-muted-foreground">
                                    {rIdx === 0 ? (
                                        <span className="font-bold text-accent-text">H</span>
                                    ) : (
                                        <button
                                            type="button"
                                            disabled={rows.length <= 2}
                                            onClick={() => removeRow(rIdx)}
                                            aria-label={`Eliminar fila ${rIdx}`}
                                            title="Eliminar fila"
                                            className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-30 cursor-pointer"
                                        >
                                            <Trash2 size={13} />
                                        </button>
                                    )}
                                </td>
                                {row.map((cell, cIdx) => (
                                    <td key={cIdx} className="border-l border-border p-1.5">
                                        <input
                                            type="text"
                                            value={cell}
                                            aria-label={
                                                rIdx === 0
                                                    ? `Encabezado columna ${cIdx + 1}`
                                                    : `Fila ${rIdx}, columna ${cIdx + 1}`
                                            }
                                            onChange={(e) => updateCell(rIdx, cIdx, e.target.value)}
                                            className={cn(
                                                'w-full rounded-lg border border-transparent bg-transparent px-2.5 py-1.5 text-sm text-foreground focus:border-accent focus:bg-background focus:outline-none',
                                                rIdx === 0 && 'font-bold',
                                                alignments[cIdx] === 'center' && 'text-center',
                                                alignments[cIdx] === 'right' && 'text-right'
                                            )}
                                        />
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Generated GFM Output */}
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
                <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Código Markdown generado (GFM)
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                        {rows.length} filas · {colCount} columnas
                    </span>
                </div>
                <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-foreground">
                    <code>{markdownOutput}</code>
                </pre>
            </div>
        </div>
    );
}
