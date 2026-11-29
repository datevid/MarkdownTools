export interface ShareDocumentPayload {
    name: string;
    content: string;
}

const SHARE_HASH_PREFIX = '#share=';
const HANDOFF_STORAGE_KEY = 'markdown-tools-pending-import';

/**
 * Compresses a Markdown document into a zero-backend `#share=` URL hash.
 * Uses dynamic import of `lz-string` so the initial bundle stays lightweight.
 */
export async function buildShareUrl(name: string, content: string): Promise<{
    url: string;
    tooLarge: boolean;
}> {
    const LZString = (await import('lz-string')).default;
    const rawJson = JSON.stringify({ n: name, c: content });
    const compressed = LZString.compressToEncodedURIComponent(rawJson);
    const base =
        typeof window !== 'undefined'
            ? `${window.location.origin}${window.location.pathname}`
            : '/';
    const url = `${base}${SHARE_HASH_PREFIX}${compressed}`;
    return {
        url,
        tooLarge: url.length > 32000,
    };
}

/**
 * Decodes a `#share=` URL hash back into a document name and content.
 */
export async function parseShareHash(hash: string): Promise<ShareDocumentPayload | null> {
    if (!hash || !hash.startsWith(SHARE_HASH_PREFIX)) return null;
    const encoded = hash.slice(SHARE_HASH_PREFIX.length).trim();
    if (!encoded) return null;

    try {
        const LZString = (await import('lz-string')).default;
        const json = LZString.decompressFromEncodedURIComponent(encoded);
        if (!json) return null;
        const parsed = JSON.parse(json) as { n?: unknown; c?: unknown };
        if (typeof parsed.c !== 'string') return null;
        const name =
            typeof parsed.n === 'string' && parsed.n.trim()
                ? parsed.n.trim()
                : 'Documento_Compartido.md';
        return { name, content: parsed.c };
    } catch {
        return null;
    }
}

/**
 * Queues one or more generated Markdown files in sessionStorage to be opened
 * automatically when navigating to `/` (the main Editor).
 */
export function queueEditorImport(files: ShareDocumentPayload[]): void {
    if (typeof window === 'undefined' || files.length === 0) return;
    try {
        window.sessionStorage.setItem(HANDOFF_STORAGE_KEY, JSON.stringify(files));
    } catch {
        // Ignore storage quota errors
    }
}

/**
 * Consumes any pending files queued by standalone tool pages.
 */
export function consumeEditorImport(): ShareDocumentPayload[] {
    if (typeof window === 'undefined') return [];
    try {
        const raw = window.sessionStorage.getItem(HANDOFF_STORAGE_KEY);
        if (!raw) return [];
        window.sessionStorage.removeItem(HANDOFF_STORAGE_KEY);
        const parsed = JSON.parse(raw) as unknown;
        if (!Array.isArray(parsed)) return [];
        return parsed.filter(
            (item): item is ShareDocumentPayload =>
                typeof item === 'object' &&
                item !== null &&
                typeof (item as ShareDocumentPayload).name === 'string' &&
                typeof (item as ShareDocumentPayload).content === 'string'
        );
    } catch {
        return [];
    }
}
