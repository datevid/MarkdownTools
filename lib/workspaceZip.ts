export interface ZipFileEntry {
    name: string;
    content: string;
}

/**
 * Packages multiple text/Markdown files into a `.zip` Blob entirely client-side.
 * Dynamically imports `jszip` on demand so it never affects initial page load.
 */
export async function createZipBlob(files: ZipFileEntry[]): Promise<Blob> {
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();

    const usedNames = new Set<string>();
    for (const file of files) {
        let safeName = file.name.trim().replace(/[<>:"/\\|?*]+/g, '_') || 'documento.md';
        if (!/\.(md|markdown|txt|html|json)$/i.test(safeName)) {
            safeName = `${safeName}.md`;
        }
        let candidate = safeName;
        let counter = 2;
        while (usedNames.has(candidate.toLowerCase())) {
            const dotIdx = safeName.lastIndexOf('.');
            candidate =
                dotIdx > 0
                    ? `${safeName.slice(0, dotIdx)}_${counter}${safeName.slice(dotIdx)}`
                    : `${safeName}_${counter}`;
            counter += 1;
        }
        usedNames.add(candidate.toLowerCase());
        zip.file(candidate, file.content);
    }

    return zip.generateAsync({ type: 'blob' });
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
