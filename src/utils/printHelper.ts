export type PrintableTargetId =
  | 'printable-certificate'
  | 'printable-progress-report'
  | 'printable-office-chapter'
  | 'printable-office-shortcuts'
  | 'printable-excel-formulas';

export interface PrintDocumentOptions {
  title: string;
  landscape?: boolean;
  fileName?: string;
  uiLang?: 'km' | 'en';
}

export interface PrintBlockedEventDetail {
  elementId: PrintableTargetId;
  title: string;
  landscape: boolean;
  fileName: string;
  uiLang: 'km' | 'en';
}

export const PRINT_BLOCKED_EVENT = 'sastratype:print-blocked';

const DYNAMIC_PAGE_STYLE_ID = 'sastratype-dynamic-page-style';
const PRINT_ANCESTOR_ATTR = 'data-print-ancestor';
const PRINT_HIDE_ATTR = 'data-print-hide';

function sanitizeFileBase(input: string): string {
  return (
    input
      .trim()
      .replace(/[^\p{L}\p{M}\p{N}_-]+/gu, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 60) || 'SelaTyping_Document'
  );
}

function collectStyleMarkup(): string {
  const parts: string[] = [];
  const headNodes = document.head.querySelectorAll('link[rel="stylesheet"], style');
  headNodes.forEach((node) => {
    if (node.id === DYNAMIC_PAGE_STYLE_ID) return;
    if (node.tagName === 'LINK') {
      const href = (node as HTMLLinkElement).href;
      if (href) {
        parts.push(`<link rel="stylesheet" href="${href.replace(/"/g, '&quot;')}">`);
      }
    } else {
      parts.push(`<style>${node.textContent || ''}</style>`);
    }
  });
  return parts.join('\n');
}

export function buildStandalonePrintHtml(
  element: HTMLElement,
  options: { title: string; landscape?: boolean }
): string {
  const clone = element.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('.print\\:hidden').forEach((el) => el.remove());

  const pageOrientation = options.landscape ? 'A4 landscape' : 'A4 portrait';
  const safeTitle = options.title
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  const styles = collectStyleMarkup();

  return `<!doctype html>
<html lang="km">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${safeTitle}</title>
  ${styles}
  <style>
    @page { size: ${pageOrientation}; margin: 10mm; }
    html, body {
      background: #ffffff !important;
      color: #0f172a !important;
      color-scheme: light !important;
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .print-toolbar {
      position: sticky;
      top: 0;
      z-index: 999;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 20px;
      background: #0f172a;
      color: #f8fafc;
      font-family: "Kantumruy Pro", "Plus Jakarta Sans", system-ui, sans-serif;
      font-size: 13px;
    }
    .print-toolbar button {
      border: 0;
      border-radius: 8px;
      padding: 8px 16px;
      background: #2563eb;
      color: #ffffff;
      font-weight: 600;
      cursor: pointer;
      font-family: inherit;
    }
    .print-toolbar button:hover { background: #1d4ed8; }
    .print-sheet {
      max-width: ${options.landscape ? '1040px' : '820px'};
      margin: 20px auto;
      padding: 0 16px 32px;
    }
    @media print {
      .print-toolbar { display: none !important; }
      .print-sheet { max-width: none !important; margin: 0 !important; padding: 0 !important; }
      #${element.id} {
        position: static !important;
        width: 100% !important;
        max-width: none !important;
        margin: 0 !important;
        box-shadow: none !important;
      }
    }
  </style>
</head>
<body>
  <div class="print-toolbar">
    <span>${safeTitle}</span>
    <button type="button" onclick="window.print()">បោះពុម្ព / រក្សាទុក PDF (Print / Save PDF)</button>
  </div>
  <main class="print-sheet">
    ${clone.outerHTML}
  </main>
  <script>
    window.addEventListener('load', function () {
      setTimeout(function () {
        try { window.print(); } catch (e) {}
      }, 300);
    });
  </script>
</body>
</html>`;
}

export function downloadStandalonePrintFile(
  elementId: PrintableTargetId,
  options: PrintDocumentOptions
): boolean {
  if (typeof document === 'undefined') return false;
  const target = document.getElementById(elementId);
  if (!target) return false;

  const html = buildStandalonePrintHtml(target, {
    title: options.title,
    landscape: options.landscape,
  });
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = options.fileName || `${sanitizeFileBase(options.title)}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  return true;
}

function clearPrintMarkers() {
  document.documentElement.removeAttribute('data-print-target');
  document
    .querySelectorAll(`[${PRINT_ANCESTOR_ATTR}]`)
    .forEach((el) => el.removeAttribute(PRINT_ANCESTOR_ATTR));
  document
    .querySelectorAll(`[${PRINT_HIDE_ATTR}]`)
    .forEach((el) => el.removeAttribute(PRINT_HIDE_ATTR));
  const styleEl = document.getElementById(DYNAMIC_PAGE_STYLE_ID);
  if (styleEl) styleEl.remove();
}

function applyPrintMarkers(target: HTMLElement, landscape: boolean) {
  clearPrintMarkers();
  document.documentElement.setAttribute('data-print-target', target.id);

  // Inject page orientation so Certificate prints A4 Landscape and sheets print A4 Portrait.
  const styleEl = document.createElement('style');
  styleEl.id = DYNAMIC_PAGE_STYLE_ID;
  styleEl.textContent = `@media print { @page { size: A4 ${landscape ? 'landscape' : 'portrait'}; margin: ${landscape ? '6mm' : '10mm'}; } }`;
  document.head.appendChild(styleEl);

  // Walk up from target to <body>, hiding non-target siblings and marking strict ancestors
  // so the printable element prints cleanly in normal flow across multiple pages without clipping.
  let current: HTMLElement | null = target;
  while (current && current !== document.body && current !== document.documentElement) {
    const parent: HTMLElement | null = current.parentElement;
    if (parent) {
      if (parent !== document.body) {
        parent.setAttribute(PRINT_ANCESTOR_ATTR, 'true');
      }
      Array.from(parent.children).forEach((sibling) => {
        if (sibling !== current && sibling instanceof HTMLElement) {
          sibling.setAttribute(PRINT_HIDE_ATTR, 'true');
        }
      });
    }
    current = parent;
  }
}

export function printElementById(
  elementId: PrintableTargetId,
  options: PrintDocumentOptions
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const target = document.getElementById(elementId);
  if (!target) return;

  const landscape = Boolean(options.landscape);
  const fileName = options.fileName || `${sanitizeFileBase(options.title)}.html`;
  const uiLang = options.uiLang || 'km';
  const prevTitle = document.title;
  const wasDark = document.documentElement.classList.contains('dark');
  let afterPrintFired = false;
  let cleaned = false;

  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    document.title = prevTitle;
    if (wasDark) {
      document.documentElement.classList.add('dark');
    }
    clearPrintMarkers();
    window.removeEventListener('afterprint', onAfterPrint);
  };

  const onAfterPrint = () => {
    afterPrintFired = true;
    cleanup();
  };

  // Switch temporarily to light mode so printed documents are always crisp ink on white paper.
  if (wasDark) {
    document.documentElement.classList.remove('dark');
  }
  applyPrintMarkers(target, landscape);
  document.title = options.title;
  window.addEventListener('afterprint', onAfterPrint);
  // Flush style recalculation before invoking the browser print dialog.
  void document.body.offsetHeight;

  const startedAt = performance.now();
  try {
    window.print();
  } catch {
    cleanup();
    window.dispatchEvent(
      new CustomEvent<PrintBlockedEventDetail>(PRINT_BLOCKED_EVENT, {
        detail: { elementId, title: options.title, landscape, fileName, uiLang },
      })
    );
    return;
  }

  const elapsed = performance.now() - startedAt;
  const inIframe = (() => {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  })();

  window.setTimeout(() => {
    if (inIframe && !afterPrintFired && elapsed < 120) {
      window.dispatchEvent(
        new CustomEvent<PrintBlockedEventDetail>(PRINT_BLOCKED_EVENT, {
          detail: { elementId, title: options.title, landscape, fileName, uiLang },
        })
      );
    }
    cleanup();
  }, 500);
}
