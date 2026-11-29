'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    ChevronLeft,
    ChevronRight,
    Download,
    Maximize2,
    Minimize2,
    Upload,
} from 'lucide-react';
import { renderMarkdownAsync } from '@/lib/markdownClient';
import { triggerBlobDownload } from '@/lib/workspaceZip';
import { cn } from '@/lib/utils';

type SlideTheme = 'light' | 'dark' | 'blue';

const SAMPLE_DECK = `# Presentación con Markdown

Crea diapositivas técnicas limpias separando cada bloque con \`---\`.

- Soporta **GFM**, código resaltado y fórmulas KaTeX
- Navega con las flechas del teclado (\`←\` / \`→\`)

---

## Arquitectura 100% Client-Side

| Ventaja | Descripción |
| :--- | :--- |
| Velocidad | Render instantáneo sin latencia de red |
| Privacidad | Tus diapositivas nunca salen del navegador |
| Exportación | Descarga un archivo HTML autónomo |

---

## Ejemplo de Código

\`\`\`ts
export function saludar(equipo: string) {
  return \`Hola, \${equipo} — listo para presentar.\`;
}
\`\`\`

---

## ¡Listo para presentar!

Haz clic en **Pantalla completa** o descarga el deck como **HTML interactivo** para compartirlo sin dependencias.
`;

const THEME_CLASSES: Record<SlideTheme, string> = {
    light: 'bg-white text-slate-900 border-slate-200',
    dark: 'bg-slate-950 text-slate-50 border-slate-800',
    blue: 'bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white border-blue-800/60',
};

export default function MarkdownSlidesTool() {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const [source, setSource] = useState(SAMPLE_DECK);
    const [activeSlide, setActiveSlide] = useState(0);
    const [theme, setTheme] = useState<SlideTheme>('dark');
    const [slideHtml, setSlideHtml] = useState('');
    const [isFullscreen, setIsFullscreen] = useState(false);

    const slides = useMemo(() => {
        const rawSlides = source
            .replace(/\r\n?/g, '\n')
            .split(/\n---+\n/)
            .map((s) => s.trim())
            .filter(Boolean);
        return rawSlides.length > 0 ? rawSlides : ['# Diapositiva vacía'];
    }, [source]);

    const safeIndex = Math.min(activeSlide, slides.length - 1);
    const currentSlideMd = slides[safeIndex] ?? '';

    useEffect(() => {
        let cancelled = false;
        void renderMarkdownAsync(currentSlideMd).then((html) => {
            if (!cancelled) setSlideHtml(html);
        });
        return () => {
            cancelled = true;
        };
    }, [currentSlideMd]);

    useEffect(() => {
        const onFsChange = () => {
            setIsFullscreen(Boolean(document.fullscreenElement));
        };
        document.addEventListener('fullscreenchange', onFsChange);
        return () => document.removeEventListener('fullscreenchange', onFsChange);
    }, []);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (
                document.activeElement?.tagName === 'TEXTAREA' ||
                document.activeElement?.tagName === 'INPUT'
            ) {
                return;
            }
            if (e.key === 'ArrowRight' || e.key === 'PageDown') {
                e.preventDefault();
                setActiveSlide((i) => Math.min(slides.length - 1, i + 1));
            } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
                e.preventDefault();
                setActiveSlide((i) => Math.max(0, i - 1));
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [slides.length]);

    const toggleFullscreen = async () => {
        if (!stageRef.current) return;
        if (!document.fullscreenElement) {
            await stageRef.current.requestFullscreen?.();
        } else {
            await document.exitFullscreen?.();
        }
    };

    const handleExportHtmlDeck = async () => {
        const renderedSlides = await Promise.all(slides.map((s) => renderMarkdownAsync(s)));
        const bg =
            theme === 'light' ? '#ffffff' : theme === 'blue' ? '#0f172a' : '#09090b';
        const fg = theme === 'light' ? '#0f172a' : '#f8fafc';
        const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Presentación Markdown Tools</title>
<style>
*{box-sizing:border-box}body{margin:0;background:${bg};color:${fg};font-family:system-ui,-apple-system,sans-serif;overflow:hidden}
.slide{display:none;height:100vh;width:100vw;padding:8vh 10vw;overflow-y:auto;flex-direction:column;justify-content:center}
.slide.active{display:flex}
.slide h1{font-size:clamp(2rem,4vw,3.5rem);margin:0 0 1rem}
.slide h2{font-size:clamp(1.6rem,3vw,2.5rem);margin:0 0 1rem}
.slide p,.slide li{font-size:clamp(1.05rem,1.8vw,1.45rem);line-height:1.6}
.slide pre{background:rgba(148,163,184,.15);padding:1rem;border-radius:10px;overflow-x:auto}
.slide table{border-collapse:collapse;width:100%;margin:1rem 0}
.slide th,.slide td{border:1px solid rgba(148,163,184,.35);padding:.6rem .9rem;text-align:left}
.nav{position:fixed;right:20px;bottom:16px;font-size:13px;opacity:.7;display:flex;gap:8px;align-items:center}
.nav button{background:rgba(148,163,184,.2);color:inherit;border:0;border-radius:8px;padding:6px 12px;cursor:pointer}
</style>
</head>
<body>
${renderedSlides.map((s, idx) => `<section class="slide${idx === 0 ? ' active' : ''}">${s}</section>`).join('\n')}
<div class="nav"><button onclick="go(-1)">←</button><span id="cnt">1 / ${renderedSlides.length}</span><button onclick="go(1)">→</button></div>
<script>
let i=0;const els=document.querySelectorAll('.slide');
function go(d){els[i].classList.remove('active');i=Math.max(0,Math.min(els.length-1,i+d));els[i].classList.add('active');document.getElementById('cnt').textContent=(i+1)+' / '+els.length;}
window.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key===' ')go(1);if(e.key==='ArrowLeft')go(-1);});
</script>
</body>
</html>`;
        triggerBlobDownload(new Blob([html], { type: 'text/html;charset=utf-8' }), 'presentacion-markdown.html');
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
                    if (f) {
                        void f.text().then((txt) => {
                            setSource(txt);
                            setActiveSlide(0);
                        });
                    }
                    e.target.value = '';
                }}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card p-3">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Tema:
                    </span>
                    {(
                        [
                            { id: 'dark', label: 'Oscuro' },
                            { id: 'light', label: 'Claro' },
                            { id: 'blue', label: 'Azul Ejecutivo' },
                        ] as const
                    ).map((t) => (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => setTheme(t.id)}
                            className={cn(
                                'rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer',
                                theme === t.id
                                    ? 'border-accent bg-accent/15 text-accent-text'
                                    : 'border-border bg-background text-foreground hover:bg-muted'
                            )}
                        >
                            {t.label}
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
                        <span>Cargar .md</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => void handleExportHtmlDeck()}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
                    >
                        <Download size={14} aria-hidden="true" />
                        <span>Exportar HTML</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => void toggleFullscreen()}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-1.5 text-xs font-bold text-accent-foreground hover:opacity-90 cursor-pointer"
                    >
                        {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                        <span>{isFullscreen ? 'Salir' : 'Pantalla completa'}</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="lg:col-span-5 flex flex-col rounded-2xl border border-border bg-card overflow-hidden">
                    <div className="border-b border-border bg-muted/40 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Markdown (usa --- entre diapositivas)
                    </div>
                    <textarea
                        value={source}
                        onChange={(e) => setSource(e.target.value)}
                        rows={16}
                        aria-label="Contenido Markdown de las diapositivas"
                        className="w-full flex-1 resize-y bg-background p-4 font-mono text-xs leading-relaxed text-foreground focus:outline-none"
                    />
                </div>

                <div className="lg:col-span-7 flex flex-col gap-3">
                    <div
                        ref={stageRef}
                        className={cn(
                            'relative flex min-h-[360px] flex-col justify-between rounded-2xl border p-8 sm:p-10 transition-colors',
                            THEME_CLASSES[theme],
                            isFullscreen && 'rounded-none border-0 p-16'
                        )}
                    >
                        <div
                            className={cn(
                                'prose max-w-none flex-1 flex flex-col justify-center',
                                theme !== 'light' && 'prose-invert'
                            )}
                            dangerouslySetInnerHTML={{ __html: slideHtml }}
                        />

                        <div className="mt-6 flex items-center justify-between border-t border-current/15 pt-4 text-xs">
                            <span className="font-mono opacity-75">
                                Diapositiva {safeIndex + 1} / {slides.length}
                            </span>
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    disabled={safeIndex === 0}
                                    onClick={() => setActiveSlide((i) => Math.max(0, i - 1))}
                                    aria-label="Diapositiva anterior"
                                    className="rounded-lg border border-current/25 p-1.5 hover:bg-current/10 disabled:opacity-30 cursor-pointer"
                                >
                                    <ChevronLeft size={16} />
                                </button>
                                <button
                                    type="button"
                                    disabled={safeIndex >= slides.length - 1}
                                    onClick={() => setActiveSlide((i) => Math.min(slides.length - 1, i + 1))}
                                    aria-label="Diapositiva siguiente"
                                    className="rounded-lg border border-current/25 p-1.5 hover:bg-current/10 disabled:opacity-30 cursor-pointer"
                                >
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
