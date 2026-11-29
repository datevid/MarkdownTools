import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';

type MdNode = {
    type: string;
    value?: string;
    depth?: number;
    url?: string;
    ordered?: boolean;
    checked?: boolean | null;
    lang?: string | null;
    children?: MdNode[];
};

export interface DocxExportOptions {
    title?: string;
    fontFamily?: 'Calibri' | 'Arial' | 'Georgia';
}

/**
 * Converts a Markdown string into a native `.docx` Word Blob entirely client-side.
 * Dynamically imports `docx` so it never bloats the initial `/` page bundle.
 */
export async function markdownToDocxBlob(
    markdown: string,
    options: DocxExportOptions = {}
): Promise<Blob> {
    const docx = await import('docx');
    const {
        Document,
        Packer,
        Paragraph,
        TextRun,
        HeadingLevel,
        ExternalHyperlink,
        Table,
        TableRow,
        TableCell,
        WidthType,
        BorderStyle,
        ShadingType,
    } = docx;

    const font = options.fontFamily ?? 'Calibri';
    const tree = unified().use(remarkParse).use(remarkGfm).parse(markdown) as unknown as MdNode;

    const headingMap: Record<number, (typeof HeadingLevel)[keyof typeof HeadingLevel]> = {
        1: HeadingLevel.HEADING_1,
        2: HeadingLevel.HEADING_2,
        3: HeadingLevel.HEADING_3,
        4: HeadingLevel.HEADING_4,
        5: HeadingLevel.HEADING_5,
        6: HeadingLevel.HEADING_6,
    };

    type InlineChild = InstanceType<typeof TextRun> | InstanceType<typeof ExternalHyperlink>;

    function buildInlineRuns(
        nodes: MdNode[] | undefined,
        style: { bold?: boolean; italics?: boolean; strike?: boolean } = {}
    ): InlineChild[] {
        if (!nodes) return [];
        const runs: InlineChild[] = [];

        for (const node of nodes) {
            switch (node.type) {
                case 'text':
                    if (node.value) {
                        runs.push(
                            new TextRun({
                                text: node.value,
                                font,
                                bold: style.bold,
                                italics: style.italics,
                                strike: style.strike,
                            })
                        );
                    }
                    break;
                case 'strong':
                    runs.push(...buildInlineRuns(node.children, { ...style, bold: true }));
                    break;
                case 'emphasis':
                    runs.push(...buildInlineRuns(node.children, { ...style, italics: true }));
                    break;
                case 'delete':
                    runs.push(...buildInlineRuns(node.children, { ...style, strike: true }));
                    break;
                case 'inlineCode':
                    runs.push(
                        new TextRun({
                            text: node.value ?? '',
                            font: 'Courier New',
                            size: 20,
                            shading: {
                                type: ShadingType.CLEAR,
                                fill: 'F1F5F9',
                            },
                        })
                    );
                    break;
                case 'break':
                    runs.push(new TextRun({ break: 1 }));
                    break;
                case 'link': {
                    const linkText = extractPlainText(node) || node.url || '';
                    if (node.url && /^https?:\/\//i.test(node.url)) {
                        runs.push(
                            new ExternalHyperlink({
                                link: node.url,
                                children: [
                                    new TextRun({
                                        text: linkText,
                                        font,
                                        style: 'Hyperlink',
                                        color: '1D4ED8',
                                        underline: {},
                                    }),
                                ],
                            })
                        );
                    } else {
                        runs.push(new TextRun({ text: linkText, font, color: '1D4ED8' }));
                    }
                    break;
                }
                case 'image':
                    runs.push(
                        new TextRun({
                            text: `[Imagen: ${extractPlainText(node) || node.url || ''}]`,
                            font,
                            italics: true,
                            color: '64748B',
                        })
                    );
                    break;
                default:
                    if (node.children) {
                        runs.push(...buildInlineRuns(node.children, style));
                    } else if (node.value) {
                        runs.push(new TextRun({ text: node.value, font, ...style }));
                    }
                    break;
            }
        }

        return runs;
    }

    function extractPlainText(node: MdNode): string {
        if (node.value) return node.value;
        if (!node.children) return '';
        return node.children.map(extractPlainText).join('');
    }

    const docChildren: Array<InstanceType<typeof Paragraph> | InstanceType<typeof Table>> = [];

    function pushBlock(node: MdNode, listDepth = 0, ordered = false, orderIndex = 1): void {
        switch (node.type) {
            case 'heading': {
                const depth = Math.min(6, Math.max(1, node.depth ?? 1));
                docChildren.push(
                    new Paragraph({
                        heading: headingMap[depth],
                        spacing: { before: depth <= 2 ? 280 : 200, after: 120 },
                        children: buildInlineRuns(node.children),
                    })
                );
                break;
            }
            case 'paragraph': {
                docChildren.push(
                    new Paragraph({
                        spacing: { after: 140, line: 300 },
                        children: buildInlineRuns(node.children),
                    })
                );
                break;
            }
            case 'blockquote': {
                const innerText = extractPlainText(node).trim();
                docChildren.push(
                    new Paragraph({
                        indent: { left: 480 },
                        spacing: { before: 120, after: 140 },
                        border: {
                            left: {
                                style: BorderStyle.SINGLE,
                                size: 18,
                                color: '2563EB',
                                space: 10,
                            },
                        },
                        shading: {
                            type: ShadingType.CLEAR,
                            fill: 'F8FAFC',
                        },
                        children: [
                            new TextRun({
                                text: innerText,
                                font,
                                italics: true,
                                color: '334155',
                            }),
                        ],
                    })
                );
                break;
            }
            case 'code': {
                const codeLines = (node.value ?? '').split('\n');
                const runs: InstanceType<typeof TextRun>[] = [];
                codeLines.forEach((line, idx) => {
                    runs.push(
                        new TextRun({
                            text: line || ' ',
                            font: 'Courier New',
                            size: 19,
                            color: '1E293B',
                            break: idx > 0 ? 1 : undefined,
                        })
                    );
                });
                docChildren.push(
                    new Paragraph({
                        spacing: { before: 120, after: 160, line: 260 },
                        shading: {
                            type: ShadingType.CLEAR,
                            fill: 'F1F5F9',
                        },
                        border: {
                            top: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
                            bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
                            left: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
                            right: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
                        },
                        children: runs,
                    })
                );
                break;
            }
            case 'thematicBreak': {
                docChildren.push(
                    new Paragraph({
                        spacing: { before: 160, after: 160 },
                        border: {
                            bottom: {
                                style: BorderStyle.SINGLE,
                                size: 6,
                                color: 'CBD5E1',
                            },
                        },
                        children: [],
                    })
                );
                break;
            }
            case 'list': {
                const isOrdered = Boolean(node.ordered);
                (node.children ?? []).forEach((item, idx) => {
                    pushBlock(item, listDepth, isOrdered, idx + 1);
                });
                break;
            }
            case 'listItem': {
                const prefix =
                    typeof node.checked === 'boolean'
                        ? node.checked
                            ? '☑ '
                            : '☐ '
                        : ordered
                          ? `${orderIndex}. `
                          : '• ';

                const children = node.children ?? [];
                children.forEach((child, idx) => {
                    if (child.type === 'paragraph') {
                        const runs = buildInlineRuns(child.children);
                        if (idx === 0) {
                            runs.unshift(new TextRun({ text: prefix, font, bold: ordered }));
                        }
                        docChildren.push(
                            new Paragraph({
                                indent: { left: 360 * (listDepth + 1) },
                                spacing: { after: 80, line: 280 },
                                children: runs,
                            })
                        );
                    } else if (child.type === 'list') {
                        pushBlock(child, listDepth + 1, Boolean(child.ordered), 1);
                    } else {
                        pushBlock(child, listDepth + 1);
                    }
                });
                break;
            }
            case 'table': {
                const rows = (node.children ?? []).map((rowNode, rowIdx) => {
                    const cells = (rowNode.children ?? []).map(
                        (cellNode) =>
                            new TableCell({
                                shading:
                                    rowIdx === 0
                                        ? { type: ShadingType.CLEAR, fill: 'F1F5F9' }
                                        : undefined,
                                children: [
                                    new Paragraph({
                                        spacing: { before: 60, after: 60 },
                                        children: buildInlineRuns(cellNode.children, {
                                            bold: rowIdx === 0,
                                        }),
                                    }),
                                ],
                            })
                    );
                    return new TableRow({
                        tableHeader: rowIdx === 0,
                        children: cells,
                    });
                });
                if (rows.length > 0) {
                    docChildren.push(
                        new Table({
                            width: { size: 100, type: WidthType.PERCENTAGE },
                            rows,
                        })
                    );
                    docChildren.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
                }
                break;
            }
            default:
                if (node.children) {
                    node.children.forEach((child) => pushBlock(child, listDepth));
                }
                break;
        }
    }

    (tree.children ?? []).forEach((child) => pushBlock(child));

    if (docChildren.length === 0) {
        docChildren.push(new Paragraph({ children: [new TextRun({ text: '', font })] }));
    }

    const doc = new Document({
        title: options.title ?? 'Documento Markdown Tools',
        creator: 'Markdown Tools',
        sections: [
            {
                properties: {},
                children: docChildren,
            },
        ],
    });

    return Packer.toBlob(doc);
}
