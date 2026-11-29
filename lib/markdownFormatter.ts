import { extractHeadings } from './headings';

/**
 * Formats and normalizes a Markdown document:
 * - Normalizes CRLF to LF
 * - Removes trailing spaces (except deliberate two-space line breaks)
 * - Collapses 3+ consecutive blank lines into 2
 * - Ensures a single space after ATX heading hashes
 * - Aligns GitHub Flavored Markdown tables cleanly
 */
export function formatMarkdownDocument(raw: string): string {
    if (!raw) return '';

    const normalized = raw.replace(/\r\n?/g, '\n');
    const lines = normalized.split('\n');
    const output: string[] = [];
    let inFence = false;
    let fenceChar = '';
    let fenceLen = 0;

    let i = 0;
    while (i < lines.length) {
        const line = lines[i];
        const fenceMatch = line.match(/^\s{0,3}(`{3,}|~{3,})(.*)$/);
        if (fenceMatch) {
            const marker = fenceMatch[1];
            const ch = marker[0];
            if (!inFence) {
                inFence = true;
                fenceChar = ch;
                fenceLen = marker.length;
            } else if (ch === fenceChar && marker.length >= fenceLen && fenceMatch[2].trim() === '') {
                inFence = false;
                fenceChar = '';
                fenceLen = 0;
            }
            output.push(line.replace(/\s+$/, ''));
            i += 1;
            continue;
        }

        if (inFence) {
            output.push(line);
            i += 1;
            continue;
        }

        // Detect GFM table block (header + delimiter row)
        if (
            i + 1 < lines.length &&
            isTableRow(line) &&
            isTableDelimiterRow(lines[i + 1])
        ) {
            const tableLines: string[] = [line, lines[i + 1]];
            let j = i + 2;
            while (j < lines.length && isTableRow(lines[j])) {
                tableLines.push(lines[j]);
                j += 1;
            }
            output.push(...formatMarkdownTable(tableLines));
            i = j;
            continue;
        }

        // Normalize ATX headings (#Title -> # Title)
        const headingMatch = line.match(/^(\s{0,3})(#{1,6})([^\s#].*)$/);
        if (headingMatch) {
            output.push(`${headingMatch[1]}${headingMatch[2]} ${headingMatch[3].trim()}`);
            i += 1;
            continue;
        }

        // Preserve deliberate two-space line break, otherwise trim trailing whitespace
        const trimmedLine = /[^\s]  $/.test(line)
            ? line.replace(/\s+$/, '  ')
            : line.replace(/[ \t]+$/, '');

        output.push(trimmedLine);
        i += 1;
    }

    // Collapse 3+ blank lines outside fences into max 2 newlines (1 blank line)
    return output
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trimEnd()
        .concat('\n');
}

function isTableRow(line: string): boolean {
    const trimmed = line.trim();
    return trimmed.includes('|') && !trimmed.startsWith('```');
}

function isTableDelimiterRow(line: string): boolean {
    const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
    const cells = trimmed.split('|').map((c) => c.trim());
    return cells.length >= 1 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

function splitTableCells(line: string): string[] {
    const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
    return trimmed.split('|').map((cell) => cell.trim());
}

function formatMarkdownTable(tableLines: string[]): string[] {
    const rows = tableLines.map(splitTableCells);
    const colCount = Math.max(...rows.map((r) => r.length));
    const normalizedRows = rows.map((r) => {
        const padded = [...r];
        while (padded.length < colCount) padded.push('');
        return padded;
    });

    const alignments = normalizedRows[1].map((cell) => {
        const left = cell.startsWith(':');
        const right = cell.endsWith(':');
        if (left && right) return 'center';
        if (right) return 'right';
        if (left) return 'left';
        return 'none';
    });

    const widths = Array.from({ length: colCount }, (_, colIdx) => {
        let maxW = 3;
        for (let r = 0; r < normalizedRows.length; r += 1) {
            if (r === 1) continue;
            maxW = Math.max(maxW, normalizedRows[r][colIdx].length);
        }
        return maxW;
    });

    return normalizedRows.map((row, rowIdx) => {
        if (rowIdx === 1) {
            const delimCells = widths.map((w, colIdx) => {
                const align = alignments[colIdx];
                if (align === 'center') return `:${'-'.repeat(Math.max(1, w - 2))}:`;
                if (align === 'right') return `${'-'.repeat(Math.max(2, w - 1))}:`;
                if (align === 'left') return `:${'-'.repeat(Math.max(2, w - 1))}`;
                return '-'.repeat(w);
            });
            return `| ${delimCells.join(' | ')} |`;
        }
        const cells = row.map((cell, colIdx) => cell.padEnd(widths[colIdx], ' '));
        return `| ${cells.join(' | ')} |`;
    });
}

/**
 * Generates a Markdown bulleted Table of Contents with valid heading anchor slugs.
 */
export function generateMarkdownToc(markdown: string): string {
    const headings = extractHeadings(markdown).filter((h) => h.level >= 2 && h.level <= 4);
    if (headings.length === 0) {
        const allHeadings = extractHeadings(markdown);
        if (allHeadings.length === 0) return '';
        const minLevel = Math.min(...allHeadings.map((h) => h.level));
        return allHeadings
            .map((h) => `${'  '.repeat(Math.max(0, h.level - minLevel))}- [${h.text}](#${h.id})`)
            .join('\n');
    }

    const minLevel = Math.min(...headings.map((h) => h.level));
    return headings
        .map((h) => `${'  '.repeat(Math.max(0, h.level - minLevel))}- [${h.text}](#${h.id})`)
        .join('\n');
}

const TOC_BLOCK_REGEX = /<!--\s*TOC\s*-->[\s\S]*?<!--\s*\/TOC\s*-->/i;

/**
 * Inserts or updates a `<!-- TOC --> ... <!-- /TOC -->` block inside a Markdown document.
 */
export function insertOrUpdateToc(markdown: string): { result: string; count: number } {
    const tocBody = generateMarkdownToc(markdown);
    if (!tocBody) {
        return { result: markdown, count: 0 };
    }

    const tocCount = tocBody.split('\n').length;
    const block = `<!-- TOC -->\n## Tabla de Contenidos\n\n${tocBody}\n<!-- /TOC -->`;

    if (TOC_BLOCK_REGEX.test(markdown)) {
        return {
            result: markdown.replace(TOC_BLOCK_REGEX, block),
            count: tocCount,
        };
    }

    // Insert right after the first H1 (or frontmatter), otherwise at top
    const lines = markdown.split('\n');
    let insertIdx = 0;

    if (lines[0]?.trim() === '---') {
        const endFm = lines.findIndex((l, idx) => idx > 0 && l.trim() === '---');
        if (endFm !== -1) insertIdx = endFm + 1;
    }

    for (let i = insertIdx; i < Math.min(lines.length, insertIdx + 12); i += 1) {
        if (/^#\s+/.test(lines[i])) {
            insertIdx = i + 1;
            break;
        }
    }

    const before = lines.slice(0, insertIdx).join('\n').trimEnd();
    const after = lines.slice(insertIdx).join('\n').trimStart();
    const result = [before, block, after].filter(Boolean).join('\n\n');

    return { result, count: tocCount };
}
